const Ecosystem = require('../src/simulation/Ecosystem');
const TerminalRenderer = require('../src/render/TerminalRenderer');

class SimulationRunner {
    constructor() {
        this.ecosystem = new Ecosystem({
            width: 60,
            height: 15,
            initialPopulation: 8,
            maxPopulation: 35
        });
        
        this.renderer = new TerminalRenderer(this.ecosystem);
        this.isRunning = true;
        this.daySpeed = 800; // ms between days
    }

    async run() {
        console.log('\x1b[36mStarting Digital Aquarium Simulation...\x1b[0m');
        console.log('Press Ctrl+C to stop the simulation\n');
        
        await this.sleep(2000);

        while (this.isRunning && this.ecosystem.fish.some(fish => fish.isAlive)) {
            this.ecosystem.simulateDay();
            this.renderer.render();
            
            // Check for extinction
            if (this.ecosystem.fish.filter(fish => fish.isAlive).length === 0) {
                console.log('\n\x1b[31m💀 ALL FISH HAVE DIED! Simulation ended.\x1b[0m');
                break;
            }
            
            await this.sleep(this.daySpeed);
        }

        this.showFinalStats();
    }

    showFinalStats() {
        const stats = this.ecosystem.getPopulationStats();
        console.log('\n\x1b[35m╔══════════════════════════════════════════════════════════════╗');
        console.log('║                       FINAL STATISTICS                      ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\x1b[0m');
        console.log(`   Simulation lasted: ${stats.day} days`);
        console.log(`   Total fish born: ${stats.statistics.totalBirths}`);
        console.log(`   Total fish died: ${stats.statistics.totalDeaths}`);
        console.log(`   Maximum population: ${stats.statistics.maxPopulation}`);
        console.log(`   Generations reached: ${stats.statistics.generations}`);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
    console.log('\n\n\x1b[33mSimulation stopped by user.\x1b[0m');
    process.exit();
});

// Run the simulation
const runner = new SimulationRunner();
runner.run().catch(console.error);
