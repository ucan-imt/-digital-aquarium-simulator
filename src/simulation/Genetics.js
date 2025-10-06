class Genetics {
    constructor(dna = null) {
        this.dna = dna || this.generateRandomDNA();
        this.expressTraits();
    }

    generateRandomDNA() {
        return {
            // Size: 0-1 (small to large)
            size: Math.random(),
            // Speed: 0-1 (slow to fast)
            speed: Math.random(),
            // Metabolism: 0-1 (low to high energy consumption)
            metabolism: Math.random(),
            // Aggression: 0-1 (passive to aggressive)
            aggression: Math.random(),
            // Fertility: 0-1 (low to high reproduction rate)
            fertility: Math.random(),
            // Color mutation chance
            colorMutation: Math.random() * 0.3,
            // Lifespan modifier
            lifespan: 0.5 + Math.random() * 0.5
        };
    }

    expressTraits() {
        this.expressedTraits = {
            actualSize: 0.3 + this.dna.size * 0.7,
            actualSpeed: 0.1 + this.dna.speed * 0.9,
            energyConsumption: 0.5 + this.dna.metabolism * 1.5,
            reproductionChance: this.dna.fertility * 0.02,
            maxAge: Math.floor(100 + this.dna.lifespan * 200)
        };
    }

    crossover(partnerDNA) {
        const childDNA = {};
        const genes = Object.keys(this.dna);
        
        for (let gene of genes) {
            // 50% chance from each parent, with small mutation chance
            if (Math.random() > 0.5) {
                childDNA[gene] = this.mutateGene(this.dna[gene]);
            } else {
                childDNA[gene] = this.mutateGene(partnerDNA[gene]);
            }
        }
        
        return new Genetics(childDNA);
    }

    mutateGene(geneValue) {
        if (Math.random() < 0.1) { // 10% mutation chance
            const mutation = (Math.random() - 0.5) * 0.3;
            return Math.max(0, Math.min(1, geneValue + mutation));
        }
        return geneValue;
    }

    getTraitSummary() {
        return {
            size: this.expressedTraits.actualSize.toFixed(2),
            speed: this.expressedTraits.actualSpeed.toFixed(2),
            metabolism: this.dna.metabolism.toFixed(2),
            lifespan: this.expressedTraits.maxAge + ' days'
        };
    }
}

module.exports = Genetics;
