class SoftAssertions {
    constructor() {
        this.errors = [];
    }

    async assert(callback, errorMessage) {
        try {
            await Promise.resolve(callback());
        }catch (err) {
            const stackTrace = new Error().stack.split('\n').slice(2,4).join('\n'); //capture only the first twc
            this.errors.push(new Error(`${errorMessage}: ${err.message}\nStack Trace:\n${stackTrace}`));
        }
    }

    throwErrors() {
        if (this.errors.length > 0) {
            throw new Error(this.errors.map(e => e.message).join('\n'));
        }
    }
}

module.exports = SoftAssertions;