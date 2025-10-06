const Genetics = require('./Genetics');

class Fish {
    constructor(name, genetics = null, generation = 1) {
        this.name = name;
        this.genetics = genetics || new Genetics();
        this.age = 0;
        this.energy = 100;
        this.health = 100;
        this.generation = generation;
        this.isAlive = true;
        this.lastReproduction = 0;
        this.offspring = 0;
        
        this.calculatePhysicalAttributes();
    }

    calculatePhysicalAttributes() {
        const traits = this.genetics.expressedTraits;
        this.symbol = this.getFishSymbol();
        this.color = this.generateColor();
        this.currentSize = traits.actualSize;
    }

    getFishSymbol() {
        const size = this.genetics.dna.size;
        if (size > 0.7) return '▓';
        if (size > 0.4) return '▒';
        return '░';
    }

    generateColor() {
        const baseColors = [
            '\x1b[36m', // Cyan
            '\x1b[34m', // Blue  
            '\x1b[35m', // Magenta
            '\x1b[32m', // Green
            '\x1b[33m'  // Yellow
        ];
        
        // Color influenced by genetics
        const colorIndex = Math.floor(this.genetics.dna.aggression * baseColors.length);
        return baseColors[Math.min(colorIndex, baseColors.length - 1)];
    }

    liveDay(environment) {
        if (!this.isAlive) return;

        this.age++;
        this.consumeEnergy();
        this.affectedByEnvironment(environment);
        this.checkAge();
    }

    consumeEnergy() {
        const consumption = this.genetics.expressedTraits.energyConsumption;
        this.energy -= consumption;
        
        if (this.energy < 30) {
            this.health -= (30 - this.energy) * 0.1;
        }
        
        if (this.energy <= 0 || this.health <= 0) {
            this.die();
        }
    }

    affectedByEnvironment(environment) {
        // Temperature effect
        const tempEffect = Math.abs(environment.temperature - 25) / 50;
        this.health -= tempEffect * 5;

        // pH effect
        const pHEffect = Math.abs(environment.pH - 7) / 3;
        this.health -= pHEffect * 3;

        // Food availability
        if (environment.foodAvailability > 0.7) {
            this.energy += 15;
        } else if (environment.foodAvailability > 0.3) {
            this.energy += 8;
        } else {
            this.energy += 3;
        }

        this.energy = Math.min(100, this.energy);
    }

    eat() {
        this.energy += 20;
        this.health += 5;
        this.energy = Math.min(100, this.energy);
        this.health = Math.min(100, this.health);
    }

    canReproduce() {
        return this.isAlive && 
               this.age > 20 &&
               this.energy > 60 &&
               this.health > 70 &&
               (this.age - this.lastReproduction) > 15;
    }

    reproduce(partner) {
        if (!this.canReproduce() || !partner.canReproduce()) {
            return null;
        }

        const childGenetics = this.genetics.crossover(partner.genetics.dna);
        const childName = `Gen${this.generation + 1}_${this.offspring + partner.offspring + 1}`;
        
        this.energy -= 25;
        partner.energy -= 25;
        this.lastReproduction = this.age;
        partner.lastReproduction = partner.age;
        this.offspring++;
        partner.offspring++;

        return new Fish(childName, childGenetics, this.generation + 1);
    }

    checkAge() {
        if (this.age > this.genetics.expressedTraits.maxAge) {
            this.die();
        }
    }

    die() {
        this.isAlive = false;
        this.symbol = '†';
        this.color = '\x1b[90m'; // Gray
    }

    getStatus() {
        return {
            name: this.name,
            generation: this.generation,
            age: this.age,
            energy: Math.max(0, this.energy.toFixed(1)),
            health: Math.max(0, this.health.toFixed(1)),
            alive: this.isAlive,
            offspring: this.offspring,
            traits: this.genetics.getTraitSummary()
        };
    }
}

module.exports = Fish;
