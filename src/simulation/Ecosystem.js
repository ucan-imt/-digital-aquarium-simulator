const Fish = require('./Fish');

class Ecosystem {
    constructor(config = {}) {
        this.config = {
            width: config.width || 60,
            height: config.height || 20,
            initialPopulation: config.initialPopulation || 5,
            maxPopulation: config.maxPopulation || 50,
            ...config
        };

        this.fish = [];
        this.day = 0;
        this.environment = {
            temperature: 25,
            pH: 7.0,
            foodAvailability: 0.8,
            pollution: 0
        };

        this.statistics = {
            totalBirths: 0,
            totalDeaths: 0,
            maxPopulation: 0,
            averageLifespan: 0,
            generations: 1
        };

        this.initializePopulation();
    }

    initializePopulation() {
        for (let i = 0; i < this.config.initialPopulation; i++) {
            const name = `Gen1_${i + 1}`;
            this.fish.push(new Fish(name));
        }
        this.statistics.maxPopulation = this.fish.length;
    }

    simulateDay() {
        this.day++;
        this.updateEnvironment();
        
        // Process each fish
        this.fish.forEach(fish => {
            fish.liveDay(this.environment);
        });

        // Handle reproduction
        this.handleReproduction();

        // Clean up dead fish and update statistics
        this.cleanupDeadFish();

        // Occasionally add food
        if (Math.random() < 0.3) {
            this.addFoodEvent();
        }

        // Random environmental events
        if (Math.random() < 0.1) {
            this.randomEvent();
        }

        this.updateStatistics();
    }

    updateEnvironment() {
        // Environment changes based on population
        const populationPressure = this.fish.length / this.config.maxPopulation;
        
        this.environment.foodAvailability = Math.max(0.1, 0.9 - populationPressure);
        this.environment.pollution = populationPressure * 0.5;
        
        // Seasonal temperature variation
        const season = Math.sin(this.day / 100) * 10;
        this.environment.temperature = 25 + season;
    }

    handleReproduction() {
        const aliveFish = this.fish.filter(fish => fish.isAlive);
        const potentialParents = aliveFish.filter(fish => fish.canReproduce());

        // Simple pairing logic
        for (let i = 0; i < potentialParents.length - 1; i += 2) {
            const parent1 = potentialParents[i];
            const parent2 = potentialParents[i + 1];

            if (parent1 && parent2 && this.fish.length < this.config.maxPopulation) {
                const child = parent1.reproduce(parent2);
                if (child) {
                    this.fish.push(child);
                    this.statistics.totalBirths++;
                }
            }
        }
    }

    cleanupDeadFish() {
        const deadFish = this.fish.filter(fish => !fish.isAlive);
        this.statistics.totalDeaths += deadFish.length;

        // Remove long-dead fish (after 5 days)
        this.fish = this.fish.filter(fish => 
            fish.isAlive || (this.day - fish.age) < 5
        );
    }

    addFoodEvent() {
        // Boost energy for random fish
        const hungryFish = this.fish.filter(fish => 
            fish.isAlive && fish.energy < 70
        );
        
        if (hungryFish.length > 0) {
            const luckyFish = hungryFish[Math.floor(Math.random() * hungryFish.length)];
            luckyFish.eat();
        }
    }

    randomEvent() {
        const events = [
            {
                name: "Algae Bloom",
                effect: () => {
                    this.environment.foodAvailability += 0.3;
                    return "Algae bloom! Food is abundant.";
                }
            },
            {
                name: "Temperature Drop", 
                effect: () => {
                    this.environment.temperature -= 5;
                    return "Sudden cold front! Temperature drops.";
                }
            },
            {
                name: "Predator Visit",
                effect: () => {
                    const victims = this.fish.filter(fish => fish.isAlive);
                    if (victims.length > 2) {
                        for (let i = 0; i < Math.min(2, victims.length); i++) {
                            victims[i].die();
                        }
                        return "Predator attack! Some fish were lost.";
                    }
                    return "Predator passed by.";
                }
            }
        ];

        const event = events[Math.floor(Math.random() * events.length)];
        return event.effect();
    }

    updateStatistics() {
        const aliveFish = this.fish.filter(fish => fish.isAlive);
        this.statistics.maxPopulation = Math.max(
            this.statistics.maxPopulation, 
            aliveFish.length
        );
        
        const generations = new Set(aliveFish.map(fish => fish.generation));
        this.statistics.generations = generations.size;
    }

    getPopulationStats() {
        const aliveFish = this.fish.filter(fish => fish.isAlive);
        const deadFish = this.fish.filter(fish => !fish.isAlive);

        return {
            day: this.day,
            population: {
                total: this.fish.length,
                alive: aliveFish.length,
                dead: deadFish.length
            },
            environment: { ...this.environment },
            statistics: { ...this.statistics }
        };
    }

    getFishStatus() {
        return this.fish.map(fish => fish.getStatus());
    }
}

module.exports = Ecosystem;
