class TerminalRenderer {
    constructor(ecosystem) {
        this.ecosystem = ecosystem;
    }

    clearScreen() {
        process.stdout.write('\x1Bc');
    }

    render() {
        this.clearScreen();
        this.renderHeader();
        this.renderAquarium();
        this.renderStats();
        this.renderFishDetails();
    }

    renderHeader() {
        console.log('\x1b[36m╔══════════════════════════════════════════════════════════════╗');
        console.log('║                DIGITAL AQUARIUM SIMULATOR                 ║');
        console.log('║                    Ecosystem in Motion                    ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\x1b[0m');
        console.log();
    }

    renderAquarium() {
        const { width, height } = this.ecosystem.config;
        const grid = this.createGrid(width, height);
        this.placeFishOnGrid(grid);
        this.drawAquarium(grid);
    }

    createGrid(width, height) {
        const grid = [];
        for (let y = 0; y < height; y++) {
            const row = [];
            for (let x = 0; x < width; x++) {
                // Create aquarium background
                if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
                    row.push('\x1b[36m█\x1b[0m'); // Border
                } else if (y === 1) {
                    row.push('\x1b[94m~\x1b[0m'); // Water surface
                } else {
                    row.push('\x1b[34m·\x1b[0m'); // Water
                }
            }
            grid.push(row);
        }
        return grid;
    }

    placeFishOnGrid(grid) {
        const aliveFish = this.ecosystem.fish.filter(fish => fish.isAlive);
        
        aliveFish.forEach(fish => {
            const x = 2 + Math.floor(Math.random() * (grid[0].length - 4));
            const y = 3 + Math.floor(Math.random() * (grid.length - 5));
            
            if (grid[y] && grid[y][x]) {
                grid[y][x] = fish.color + fish.symbol + '\x1b[0m';
            }
        });
    }

    drawAquarium(grid) {
        grid.forEach(row => {
            console.log('    ' + row.join(''));
        });
    }

    renderStats() {
        const stats = this.ecosystem.getPopulationStats();
        const env = stats.environment;
        
        console.log('\n\x1b[33m╔══════════════════════════════════════════════════════════════╗');
        console.log('║                         STATISTICS                          ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\x1b[0m');
        
        console.log(`   Day: ${stats.day} │ Population: ${stats.population.alive} alive, ${stats.population.dead} dead`);
        console.log(`   Temperature: ${env.temperature.toFixed(1)}°C │ pH: ${env.pH.toFixed(1)} │ Food: ${(env.foodAvailability * 100).toFixed(0)}%`);
        console.log(`   Total Births: ${stats.statistics.totalBirths} │ Total Deaths: ${stats.statistics.totalDeaths}`);
        console.log(`   Generations: ${stats.statistics.generations} │ Max Population: ${stats.statistics.maxPopulation}`);
    }

    renderFishDetails() {
        const aliveFish = this.ecosystem.fish.filter(fish => fish.isAlive);
        
        console.log('\n\x1b[32m╔══════════════════════════════════════════════════════════════╗');
        console.log('║                          FISH STATUS                        ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\x1b[0m');
        
        if (aliveFish.length === 0) {
            console.log('   No living fish in the aquarium...');
            return;
        }

        // Show first 8 fish
        aliveFish.slice(0, 8).forEach(fish => {
            const status = fish.getStatus();
            console.log(`   ${fish.color}${fish.symbol}\x1b[0m ${status.name} (Gen${status.generation}) - Age: ${status.age} │ Energy: ${status.energy} │ Health: ${status.health}`);
        });

        if (aliveFish.length > 8) {
            console.log(`   ... and ${aliveFish.length - 8} more fish`);
        }
    }
}

module.exports = TerminalRenderer;
