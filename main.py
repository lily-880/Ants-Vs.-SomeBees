"""Ants Vs. SomeBees - A Python game based on minigame-1 template"""

import random
from collections import OrderedDict

################
# Core Classes #
################


class Place:
    """A Place holds insects and has an exit to another Place."""
    is_hive = False

    def __init__(self, name, exit=None):
        """Create a Place with the given NAME and EXIT.

        name -- A string; the name of this Place.
        exit -- The Place reached by exiting this Place (may be None).
        """
        self.name = name
        self.exit = exit
        self.bees = []        # A list of Bees
        self.ant = None       # An Ant
        self.entrance = None  # A Place
        if self.exit is not None:
            self.exit.entrance = self

    def add_insect(self, insect):
        """Asks the insect to add itself to this place."""
        insect.add_to(self)

    def remove_insect(self, insect):
        """Asks the insect to remove itself from this place."""
        insect.remove_from(self)

    def __str__(self):
        return self.name


class Insect:
    """An Insect, the base class of Ant and Bee, has health and a Place."""

    next_id = 0  # Every insect gets a unique id number
    damage = 0
    is_waterproof = False

    def __init__(self, health, place=None):
        """Create an Insect with a health amount and a starting PLACE."""
        self.health = health
        self.place = place

        # assign a unique ID to every insect
        self.id = Insect.next_id
        Insect.next_id += 1

    def reduce_health(self, amount):
        """Reduce health by AMOUNT, and remove the insect from its place if it
        has no health remaining."""
        self.health -= amount
        if self.health <= 0:
            self.zero_health_callback()
            self.place.remove_insect(self)

    def action(self, gamestate):
        """The action performed each turn."""
        pass

    def zero_health_callback(self):
        """Called when health reaches 0 or below."""
        pass

    def add_to(self, place):
        self.place = place

    def remove_from(self, place):
        self.place = None

    def __repr__(self):
        cname = type(self).__name__
        return '{0}({1}, {2})'.format(cname, self.health, self.place)


class Ant(Insect):
    """An Ant occupies a place and does work for the colony."""

    implemented = False  # Only implemented Ant classes should be instantiated
    food_cost = 0
    is_container = False
    blocks_path = True

    def __init__(self, health=1):
        super().__init__(health)
        self.doubled = False

    def can_contain(self, other):
        return False

    def store_ant(self, other):
        assert False, "{0} cannot contain an ant".format(self)

    def remove_ant(self, other):
        assert False, "{0} cannot contain an ant".format(self)

    def add_to(self, place):
        if place.ant is None:
            place.ant = self
        else:
            if place.ant.can_contain(self):
                place.ant.store_ant(self)
            elif self.can_contain(place.ant):
                self.store_ant(place.ant)
                place.ant = self
            else:
                assert place.ant is None, 'Too many ants in {0}'.format(place)
        Insect.add_to(self, place)

    def remove_from(self, place):
        if place.ant is self:
            place.ant = None
        elif place.ant is None:
            assert False, '{0} is not in {1}'.format(self, place)
        else:
            place.ant.remove_ant(self)
        Insect.remove_from(self, place)

    def double(self):
        """Double this ants's damage, if it has not already been doubled."""
        if not self.doubled:
            self.damage *= 2
            self.doubled = True


class HarvesterAnt(Ant):
    """HarvesterAnt produces 1 additional food per turn for the colony."""

    name = 'Harvester'
    implemented = True
    food_cost = 2

    def action(self, gamestate):
        """Produce 1 additional food for the colony."""
        gamestate.food += 1


class ThrowerAnt(Ant):
    """ThrowerAnt throws a leaf each turn at the nearest Bee in its range."""

    name = 'Thrower'
    implemented = True
    damage = 1
    food_cost = 3
    lower_bound = 0
    upper_bound = float('inf')

    def nearest_bee(self):
        """Return the nearest Bee in a Place (that is not the hive) connected to
        the ThrowerAnt's Place by following entrances."""
        def search(place, dist):
            if place is None or place.is_hive:
                return None
            if place.bees and self.lower_bound <= dist <= self.upper_bound:
                return random_bee(place.bees)
            return search(place.entrance, dist + 1)
        return search(self.place, 0)

    def throw_at(self, target):
        """Throw a leaf at the target Bee, reducing its health."""
        if target is not None:
            target.reduce_health(self.damage)

    def action(self, gamestate):
        """Throw a leaf at the nearest Bee in range."""
        self.throw_at(self.nearest_bee())


def random_bee(bees):
    """Return a random bee from a list of bees, or return None if bees is empty."""
    assert isinstance(bees, list), \
        "random_bee's argument should be a list but was a %s" % type(bees).__name__
    if bees:
        return random.choice(bees)


class ShortThrower(ThrowerAnt):
    """A ThrowerAnt that only throws leaves at Bees at most 3 places away."""

    name = 'Short'
    food_cost = 2
    implemented = True
    lower_bound = 0
    upper_bound = 3


class LongThrower(ThrowerAnt):
    """A ThrowerAnt that only throws leaves at Bees at least 5 places away."""

    name = 'Long'
    food_cost = 2
    implemented = True
    lower_bound = 5
    upper_bound = float('inf')


class FireAnt(Ant):
    """FireAnt cooks any Bee in its Place when it expires."""

    name = 'Fire'
    damage = 3
    food_cost = 5
    implemented = True

    def __init__(self, health=3):
        """Create an Ant with a HEALTH quantity."""
        super().__init__(health)

    def reduce_health(self, amount):
        """Reduce health by AMOUNT, and remove the FireAnt from its place if it
        has no health remaining."""
        place = self.place
        for bee in list(self.place.bees):
            bee.reduce_health(amount)
        super().reduce_health(amount)
        if self.health <= 0:
            for bee in list(place.bees):
                bee.reduce_health(self.damage)


class WallAnt(Ant):
    """WallAnt is a tough ant that can take more damage."""
    name = 'Wall'
    food_cost = 4
    implemented = True

    def __init__(self, health=4):
        """Create an Ant with a HEALTH quantity."""
        super().__init__(health)


class HungryAnt(Ant):
    """HungryAnt eats bees whole."""
    name = 'Hungry'
    food_cost = 4
    implemented = True
    chew_cooldown = 3

    def __init__(self, health=1):
        """Create an Ant with a HEALTH quantity."""
        super().__init__(health)
        self.cooldown = 0

    def action(self, gamestate):
        if self.cooldown != 0:
            self.cooldown -= 1
        else:
            if self.place.bees:
                eat = random_bee(self.place.bees)
                eat.reduce_health(eat.health)
                self.cooldown = self.chew_cooldown


class ContainerAnt(Ant):
    """ContainerAnt can share a space with other ants by containing them."""
    is_container = True

    def __init__(self, health):
        super().__init__(health)
        self.ant_contained = None

    def can_contain(self, other):
        return self.ant_contained is None and not other.is_container

    def store_ant(self, ant):
        self.ant_contained = ant

    def remove_ant(self, ant):
        if self.ant_contained is not ant:
            assert False, "{} does not contain {}".format(self, ant)
        self.ant_contained = None

    def remove_from(self, place):
        # Special handling for container ants
        if place.ant is self:
            # Container was removed. Contained ant should remain in the game
            place.ant = place.ant.ant_contained
            Insect.remove_from(self, place)
        else:
            # default to normal behavior
            Ant.remove_from(self, place)

    def action(self, gamestate):
        if self.ant_contained:
            self.ant_contained.action(gamestate)


class BodyguardAnt(ContainerAnt):
    """BodyguardAnt provides protection to other Ants."""

    name = 'Bodyguard'
    food_cost = 4
    implemented = True

    def __init__(self, health=2):
        """Create an Ant with a HEALTH quantity."""
        super().__init__(health)


class TankAnt(ContainerAnt):
    """TankAnt is a container ant that also damages nearby bees."""
    name = 'Tank'
    food_cost = 6
    implemented = True
    damage = 1

    def __init__(self, health=2):
        """Create an Ant with a HEALTH quantity."""
        super().__init__(health)

    def action(self, gamestate):
        super().action(gamestate)
        for bee in list(self.place.bees):
            bee.reduce_health(self.damage)


class Water(Place):
    """Water is a place that can only hold waterproof insects."""

    def add_insect(self, insect):
        """Add an Insect to this place. If the insect is not waterproof, reduce
        its health to 0."""
        super().add_insect(insect)
        if not insect.is_waterproof:
            insect.reduce_health(insect.health)


class ScubaThrower(ThrowerAnt):
    """ScubaThrower is a waterproof thrower ant."""
    name = 'Scuba'
    food_cost = 6
    implemented = True
    is_waterproof = True


class QueenAnt(ThrowerAnt):
    """QueenAnt boosts the damage of all ants behind her."""

    name = 'Queen'
    food_cost = 7
    implemented = True

    def action(self, gamestate):
        """A queen ant throws a leaf, but also doubles the damage of ants
        in her tunnel."""
        super().action(gamestate)
        def double_d(place):
            if place is None:
                return
            if place.ant:
                if not place.ant.doubled:
                    place.ant.double()
                if place.ant.is_container and place.ant.ant_contained and not place.ant.ant_contained.doubled:
                    place.ant.ant_contained.double()
            if place.exit:
                double_d(place.exit)
        double_d(self.place.exit)

    def reduce_health(self, amount):
        """Reduce health by AMOUNT, and if the QueenAnt has no health
        remaining, signal the end of the game."""
        super().reduce_health(amount)
        if self.health <= 0:
            ants_lose()


class SlowThrower(ThrowerAnt):
    """ThrowerAnt that causes Slow on Bees."""

    name = 'Slow'
    food_cost = 6
    implemented = True
    damage = 0

    def throw_at(self, target):
        """Throw a leaf at the target Bee, reducing its health."""
        super().throw_at(target)
        if target is not None:
            target.slow_turns = 5
            original_action = target.action
            def new_action(gamestate):
                if target.slow_turns > 0:
                    if gamestate.time % 2 == 0:
                        original_action(gamestate)
                    target.slow_turns -= 1
                else:
                    original_action(gamestate)
            target.action = new_action


class ScaryThrower(ThrowerAnt):
    """ThrowerAnt that intimidates Bees, making them back away instead of advancing."""

    name = 'Scary'
    food_cost = 6
    implemented = True
    length = 2

    def throw_at(self, target):
        """Throw a leaf at the target Bee, reducing its health."""
        super().throw_at(target)
        if target is not None:
            target.scare(self.length)


class NinjaAnt(Ant):
    """NinjaAnt does not block the path and damages all bees in its place."""

    name = 'Ninja'
    damage = 1
    food_cost = 5
    implemented = True
    blocks_path = False

    def action(self, gamestate):
        """Damage all bees in the current place."""
        for bee in list(self.place.bees):
            bee.reduce_health(self.damage)


class LaserAnt(ThrowerAnt):
    """ThrowerAnt that damages all Insects standing in its path."""

    name = 'Laser'
    food_cost = 10
    implemented = True
    damage = 2

    def __init__(self, health=1):
        super().__init__(health)
        self.insects_shot = 0

    def insects_in_front(self):
        """Return a dictionary of insects in front of this LaserAnt and their distances."""
        def search(place, dist):
            returned = {}
            if place is None or place.is_hive:
                return {}
            if place.bees:
                for bee in place.bees:
                    returned[bee] = dist
            if place.ant is not None and place.ant is not self:
                returned[place.ant] = dist
            return {**returned, **search(place.entrance, dist + 1)}
        return search(self.place, 0)

    def calculate_damage(self, distance):
        """Calculate the damage based on distance and number of insects shot."""
        real_damage = self.damage
        real_damage -= 0.25 * distance
        real_damage -= 0.0625 * self.insects_shot
        return max(0, real_damage)

    def action(self, gamestate):
        """Shoot a laser at all insects in front."""
        insects_and_distances = self.insects_in_front()
        for insect, distance in insects_and_distances.items():
            damage = self.calculate_damage(distance)
            insect.reduce_health(damage)
            if damage > 0:
                self.insects_shot += 1


class Bee(Insect):
    """A Bee moves from place to place, following exits and stinging ants."""

    name = 'Bee'
    damage = 1
    is_waterproof = True

    def sting(self, ant):
        """Attack an ANT, reducing its health by 1."""
        ant.reduce_health(self.damage)

    def move_to(self, place):
        """Move from the Bee's current Place to a new PLACE."""
        self.place.remove_insect(self)
        place.add_insect(self)

    def blocked(self):
        """Return True if this Bee cannot advance to the next Place."""
        return self.place.ant is not None and self.place.ant.blocks_path

    def action(self, gamestate):
        """A Bee's action stings the Ant that blocks its exit if it is blocked,
        or moves to the exit of its current place otherwise."""
        destination = self.place.exit
        if hasattr(self, 'scared_turns') and self.scared_turns > 0:
            if not self.place.entrance.is_hive:
                destination = self.place.entrance
            else:
                destination = self.place
            self.scared_turns -= 1
        if self.blocked():
            self.sting(self.place.ant)
        elif self.health > 0 and destination is not None:
            self.move_to(destination)

    def add_to(self, place):
        place.bees.append(self)
        super().add_to(place)

    def remove_from(self, place):
        place.bees.remove(self)
        super().remove_from(place)

    def scare(self, length):
        """If this Bee has not been scared before, cause it to attempt to
        go backwards LENGTH times."""
        if not hasattr(self, 'has_been_scared'):
            self.has_been_scared = True
            self.scared_turns = length


class Wasp(Bee):
    """Class of Bee that has higher damage."""
    name = 'Wasp'
    damage = 2


class Boss(Wasp):
    """The leader of the bees. Damage to the boss by any attack is capped."""
    name = 'Boss'
    damage_cap = 8

    def reduce_health(self, amount):
        super().reduce_health(min(amount, self.damage_cap))


class Hive(Place):
    """The Place from which the Bees launch their assault."""
    is_hive = True

    def __init__(self, assault_plan):
        self.name = 'Hive'
        self.assault_plan = assault_plan
        self.bees = []
        for bee in assault_plan.all_bees():
            self.add_insect(bee)
        # The following attributes are always None for a Hive
        self.entrance = None
        self.ant = None
        self.exit = None

    def strategy(self, gamestate):
        exits = [p for p in gamestate.places.values() if p.entrance is self]
        for bee in self.assault_plan.get(gamestate.time, []):
            bee.move_to(random.choice(exits))
            gamestate.active_bees.append(bee)


class GameState:
    """An ant collective that manages global game state and simulates time."""

    def __init__(self, beehive, ant_types, create_places, dimensions, food=2):
        """Create an GameState for simulating a game."""
        self.time = 0
        self.food = food
        self.beehive = beehive
        self.ant_types = OrderedDict((a.name, a) for a in ant_types)
        self.dimensions = dimensions
        self.active_bees = []
        self.configure(beehive, create_places)

    def configure(self, beehive, create_places):
        """Configure the places in the colony."""
        self.base = AntHomeBase('Ant Home Base')
        self.places = OrderedDict()
        self.bee_entrances = []

        def register_place(place, is_bee_entrance):
            self.places[place.name] = place
            if is_bee_entrance:
                place.entrance = beehive
                self.bee_entrances.append(place)
        register_place(self.beehive, False)
        create_places(self.base, register_place,
                      self.dimensions[0], self.dimensions[1])

    def ants_take_actions(self):
        """Ask ants to take actions"""
        for ant in self.ants:
            if ant.health > 0:
                ant.action(self)

    def bees_take_actions(self, num_bees):
        """Ask bees to take actions"""
        for bee in self.active_bees[:]:
            if bee.health > 0:
                bee.action(self)
            if bee.health <= 0:
                num_bees -= 1
                self.active_bees.remove(bee)
        if num_bees == 0:
            raise AntsWinException()
        return num_bees

    def simulate(self):
        """Simulate an attack on the ant colony."""
        num_bees = len(self.bees)
        try:
            while True:
                self.beehive.strategy(self)  # Bees invade from hive
                yield None  # After yielding, players have time to place ants
                self.ants_take_actions()
                self.time += 1
                yield None  # After yielding, wait for throw leaf animation to play, then ask bees to take action
                num_bees = self.bees_take_actions(num_bees)
        except AntsWinException:
            print('All bees are vanquished. You win!')
            yield True
        except AntsLoseException:
            print('The bees reached homebase or the queen ant has perished. Please try again :(')
            yield False

    def deploy_ant(self, place_name, ant_type_name):
        """Place an ant if enough food is available."""
        ant_type = self.ant_types[ant_type_name]
        if ant_type.food_cost > self.food:
            print('Not enough food remains to place ' + ant_type.__name__)
        else:
            ant = ant_type()
            self.places[place_name].add_insect(ant)
            self.food -= ant.food_cost
            return ant

    def remove_ant(self, place_name):
        """Remove an Ant from the game."""
        place = self.places[place_name]
        if place.ant is not None:
            place.remove_insect(place.ant)

    @property
    def ants(self):
        return [p.ant for p in self.places.values() if p.ant is not None]

    @property
    def bees(self):
        return [b for p in self.places.values() for b in p.bees]

    @property
    def insects(self):
        return self.ants + self.bees

    def __str__(self):
        status = ' (Food: {0}, Time: {1})'.format(self.food, self.time)
        return str([str(i) for i in self.ants + self.bees]) + status


class AntHomeBase(Place):
    """AntHomeBase at the end of the tunnel, where the queen normally resides."""

    def add_insect(self, insect):
        """Add an Insect to this Place.

        Can't actually add Ants to a AntHomeBase. However, if a Bee attempts to
        enter the AntHomeBase, a AntsLoseException is raised, signaling the end
        of a game.
        """
        assert isinstance(insect, Bee), 'Cannot add {0} to AntHomeBase'
        raise AntsLoseException()


def ants_win():
    """Signal that Ants win."""
    raise AntsWinException()


def ants_lose():
    """Signal that Ants lose."""
    raise AntsLoseException()


def ant_types():
    """Return a list of all implemented Ant classes."""
    all_ant_types = []
    new_types = [Ant]
    while new_types:
        new_types = [t for c in new_types for t in c.__subclasses__()]
        all_ant_types.extend(new_types)
    return [t for t in all_ant_types if t.implemented]


def bee_types():
    """Return a list of all implemented Bee classes."""
    all_bee_types = []
    new_types = [Bee]
    while new_types:
        new_types = [t for c in new_types for t in c.__subclasses__()]
        all_bee_types.extend(new_types)
    return all_bee_types


class GameOverException(Exception):
    """Base game over Exception."""
    pass


class AntsWinException(GameOverException):
    """Exception to signal that the ants win."""
    pass


class AntsLoseException(GameOverException):
    """Exception to signal that the ants lose."""
    pass


###########
# Layouts #
###########


def wet_layout(queen, register_place, tunnels=3, length=9, moat_frequency=3):
    """Register a mix of wet and and dry places."""
    for tunnel in range(tunnels):
        exit = queen
        for step in range(length):
            if moat_frequency != 0 and (step + 1) % moat_frequency == 0:
                exit = Water('water_{0}_{1}'.format(tunnel, step), exit)
            else:
                exit = Place('tunnel_{0}_{1}'.format(tunnel, step), exit)
            register_place(exit, step == length - 1)


def dry_layout(queen, register_place, tunnels=3, length=9):
    """Register dry tunnels."""
    wet_layout(queen, register_place, tunnels, length, 0)


#################
# Assault Plans #
#################

class AssaultPlan(dict):
    """The Bees' plan of attack for the colony.  Attacks come in timed waves."""

    def add_wave(self, bee_type, bee_health, time, count):
        """Add a wave at time with count Bees that have the specified health."""
        bees = [bee_type(bee_health) for _ in range(count)]
        self.setdefault(time, []).extend(bees)
        return self

    def all_bees(self):
        """Place all Bees in the beehive and return the list of Bees."""
        return [bee for wave in self.values() for bee in wave]


if __name__ == '__main__':
    """Run a simple test of the game."""
    # Create an assault plan
    plan = AssaultPlan()
    plan.add_wave(Bee, 3, 0, 2)  # 2 regular bees at time 0
    plan.add_wave(Wasp, 4, 5, 1)  # 1 wasp at time 5
    plan.add_wave(Boss, 10, 10, 1)  # 1 boss at time 10

    # Create a beehive with the assault plan
    beehive = Hive(plan)

    # Create a game state with dry layout
    game = GameState(beehive, ant_types(), dry_layout, (3, 9))

    # Deploy some ants
    game.deploy_ant('tunnel_0_0', 'Harvester')
    game.deploy_ant('tunnel_1_0', 'Thrower')
    game.deploy_ant('tunnel_2_0', 'Wall')

    # Simulate the game
    print("Starting Ants Vs. SomeBees game...")
    for result in game.simulate():
        if result is not None:
            break
        print(game)
