// Focus Proto - OOP Implementation
// A city-building focus app where users earn buildings through focus sessions

class Building {
    constructor(id, name, type, coinCost, minSessionLength, description = '', imagePath = null) {
        this.id = id;
        this.name = name;
        this.type = type; // 'residential', 'commercial', 'special', 'decoration', 'wall'
        this.coinCost = coinCost;
        this.minSessionLength = minSessionLength; // in minutes
        this.description = description;
        this.imagePath = imagePath;
        this.metadata = {}; // Will store placement date, session info, custom notes
    }

    canBeUsedForSession(sessionLength) {
        return sessionLength >= this.minSessionLength;
    }

    setPlacementMetadata(sessionLength, customNote = '') {
        this.metadata = {
            placementDate: new Date(),
            sessionLength: sessionLength,
            customNote: customNote
        };
    }
}

class Ruin extends Building {
    constructor(originalBuilding) {
        super(
            `ruin_${originalBuilding.id}_${Date.now()}`,
            `Ruined ${originalBuilding.name}`,
            'ruin',
            Math.ceil(originalBuilding.coinCost * 0.3), // Cost 30% of original to remove
            0,
            `A ruin from a failed focus session. Originally was going to be: ${originalBuilding.name}`
        );
        this.originalBuilding = originalBuilding;
        this.isRuin = true;
    }
}

class BuildingCatalog {
    constructor() {
        this.defaultBuildings = this.createDefaultBuildings();
        this.premiumBuildings = this.createPremiumBuildings();
    }

    createDefaultBuildings() {
        return [
            new Building('house_basic', 'Basic House', 'residential', 0, 25, 'A simple starter home'),
            new Building('shop_small', 'Small Shop', 'commercial', 50, 25, 'A cozy neighborhood shop'),
            new Building('tree_oak', 'Oak Tree', 'decoration', 20, 25, 'A beautiful oak tree'),
            new Building('wall_stone', 'Stone Wall', 'wall', 10, 25, 'Basic stone wall section'),
        ];
    }

    createPremiumBuildings() {
        return [
            new Building('mansion', 'Mansion', 'residential', 200, 60, 'A luxurious mansion for longer sessions'),
            new Building('skyscraper', 'Skyscraper', 'commercial', 500, 120, 'An impressive skyscraper for marathon sessions'),
            new Building('fountain', 'Ornate Fountain', 'special', 150, 45, 'A beautiful centerpiece fountain'),
            new Building('castle', 'Medieval Castle', 'special', 1000, 120, 'The ultimate achievement building'),
        ];
    }

    getAvailableBuildingsForSession(sessionLength, unlockedBuildings) {
        const allAvailable = [...this.defaultBuildings, ...unlockedBuildings];
        return allAvailable.filter(building => building.canBeUsedForSession(sessionLength));
    }

    getBuildingById(id) {
        const allBuildings = [...this.defaultBuildings, ...this.premiumBuildings];
        return allBuildings.find(building => building.id === id);
    }
}

class City {
    constructor(gridSize = 10) {
        this.gridSize = gridSize;
        this.grid = this.initializeGrid();
        this.placedBuildings = [];
        this.expandThreshold = 0.7; // Expand when 70% full
    }

    initializeGrid() {
        const grid = [];
        for (let x = 0; x < this.gridSize; x++) {
            grid[x] = [];
            for (let y = 0; y < this.gridSize; y++) {
                grid[x][y] = null; // null = empty space
            }
        }
        return grid;
    }

    placeBuilding(building, x, y, customNote = '') {
        if (!this.isValidPlacement(x, y)) {
            throw new Error(`Cannot place building at position (${x}, ${y})`);
        }

        // Clone the building to avoid modifying the catalog version
        const placedBuilding = Object.assign(Object.create(Object.getPrototypeOf(building)), building);
        placedBuilding.setPlacementMetadata(building.metadata?.sessionLength || 0, customNote);
        
        this.grid[x][y] = placedBuilding;
        this.placedBuildings.push({
            building: placedBuilding,
            x: x,
            y: y,
            placedAt: new Date()
        });

        this.checkForExpansion();
        return true;
    }

    placeRuinRandomly(ruin) {
        const emptySpaces = this.getEmptySpaces();
        if (emptySpaces.length === 0) {
            this.expandGrid();
            return this.placeRuinRandomly(ruin);
        }

        const randomIndex = Math.floor(Math.random() * emptySpaces.length);
        const { x, y } = emptySpaces[randomIndex];
        
        this.grid[x][y] = ruin;
        this.placedBuildings.push({
            building: ruin,
            x: x,
            y: y,
            placedAt: new Date(),
            isRuin: true
        });

        return { x, y };
    }

    removeBuilding(x, y) {
        if (!this.isValidPosition(x, y) || !this.grid[x][y]) {
            return false;
        }

        const building = this.grid[x][y];
        this.grid[x][y] = null;
        
        // Remove from placedBuildings array
        this.placedBuildings = this.placedBuildings.filter(
            placed => !(placed.x === x && placed.y === y)
        );

        return building;
    }

    isValidPlacement(x, y) {
        return this.isValidPosition(x, y) && this.grid[x][y] === null;
    }

    isValidPosition(x, y) {
        return x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize;
    }

    getEmptySpaces() {
        const empty = [];
        for (let x = 0; x < this.gridSize; x++) {
            for (let y = 0; y < this.gridSize; y++) {
                if (this.grid[x][y] === null) {
                    empty.push({ x, y });
                }
            }
        }
        return empty;
    }

    getOccupancyRate() {
        const totalSpaces = this.gridSize * this.gridSize;
        const occupiedSpaces = totalSpaces - this.getEmptySpaces().length;
        return occupiedSpaces / totalSpaces;
    }

    checkForExpansion() {
        if (this.getOccupancyRate() >= this.expandThreshold) {
            this.expandGrid();
        }
    }

    expandGrid() {
        const newSize = this.gridSize + 5; // Expand by 5 in each direction
        const newGrid = [];

        // Initialize new larger grid
        for (let x = 0; x < newSize; x++) {
            newGrid[x] = [];
            for (let y = 0; y < newSize; y++) {
                newGrid[x][y] = null;
            }
        }

        // Copy existing buildings to center of new grid
        const offset = Math.floor((newSize - this.gridSize) / 2);
        for (let x = 0; x < this.gridSize; x++) {
            for (let y = 0; y < this.gridSize; y++) {
                if (this.grid[x][y]) {
                    newGrid[x + offset][y + offset] = this.grid[x][y];
                }
            }
        }

        // Update placed buildings coordinates
        this.placedBuildings.forEach(placed => {
            placed.x += offset;
            placed.y += offset;
        });

        this.grid = newGrid;
        this.gridSize = newSize;
        
        console.log(`City expanded to ${newSize}x${newSize} grid`);
    }

    getCityStats() {
        const stats = {
            totalBuildings: this.placedBuildings.length,
            ruins: this.placedBuildings.filter(p => p.building.isRuin).length,
            buildingTypes: {},
            gridSize: this.gridSize,
            occupancyRate: this.getOccupancyRate()
        };

        this.placedBuildings.forEach(placed => {
            const type = placed.building.type;
            stats.buildingTypes[type] = (stats.buildingTypes[type] || 0) + 1;
        });

        return stats;
    }
}

class FocusSession {
    constructor(user, building, durationMinutes) {
        this.user = user;
        this.building = building;
        this.durationMinutes = durationMinutes;
        this.startTime = null;
        this.endTime = null;
        this.status = 'created'; // 'created', 'active', 'completed', 'failed', 'cancelled'
        this.canCancel = true; // Can cancel without penalty for first 30 seconds
        this.cancelGracePeriod = 30000; // 30 seconds in milliseconds
        this.gracePeriodTimer = null; // Store timer reference for cleanup
    }

    start() {
        if (this.status !== 'created') {
            throw new Error('Session has already been started or completed');
        }

        if (!this.building.canBeUsedForSession(this.durationMinutes)) {
            throw new Error(`Building ${this.building.name} requires minimum ${this.building.minSessionLength} minutes`);
        }

        this.startTime = new Date();
        this.status = 'active';
        
        console.log(`Started ${this.durationMinutes}-minute focus session for ${this.building.name}`);
        
        // After grace period, cancellation will result in ruin
        this.gracePeriodTimer = setTimeout(() => {
            this.canCancel = false;
        }, this.cancelGracePeriod);

        return this;
    }

    cleanup() {
        // Clear the grace period timer to prevent hanging
        if (this.gracePeriodTimer) {
            clearTimeout(this.gracePeriodTimer);
            this.gracePeriodTimer = null;
        }
    }

    complete() {
        if (this.status !== 'active') {
            throw new Error('Session is not active');
        }

        this.endTime = new Date();
        this.status = 'completed';
        this.cleanup(); // Clear any pending timers

        // Calculate coins earned (more coins for longer sessions)
        const baseCoins = 10;
        const timeBonus = Math.floor(this.durationMinutes / 25) * 5;
        const coinsEarned = baseCoins + timeBonus;

        console.log(`Session completed! Earned ${coinsEarned} coins.`);
        
        return {
            success: true,
            coinsEarned: coinsEarned,
            building: this.building,
            sessionLength: this.durationMinutes
        };
    }

    cancel() {
        if (this.status !== 'active') {
            throw new Error('Session is not active');
        }

        this.endTime = new Date();
        this.cleanup(); // Clear any pending timers

        if (this.canCancel) {
            // Grace period cancellation - no penalty
            this.status = 'cancelled';
            console.log('Session cancelled within grace period - no penalty');
            return { success: true, penalty: false };
        } else {
            // Cancellation after grace period - creates ruin
            this.status = 'failed';
            const ruin = new Ruin(this.building);
            console.log(`Session cancelled after grace period - created ruin: ${ruin.name}`);
            return { success: false, penalty: true, ruin: ruin };
        }
    }

    fail() {
        if (this.status !== 'active') {
            throw new Error('Session is not active');
        }

        this.endTime = new Date();
        this.status = 'failed';
        this.cleanup(); // Clear any pending timers
        
        const ruin = new Ruin(this.building);
        console.log(`Session failed - created ruin: ${ruin.name}`);
        
        return { success: false, ruin: ruin };
    }

    getSessionInfo() {
        return {
            building: this.building.name,
            duration: this.durationMinutes,
            status: this.status,
            startTime: this.startTime,
            endTime: this.endTime,
            canCancel: this.canCancel
        };
    }
}

class User {
    constructor(username) {
        this.username = username;
        this.coins = 100; // Starting coins
        this.city = new City();
        this.unlockedBuildings = []; // Premium buildings they've purchased
        this.sessionHistory = [];
        this.currentSession = null;
        this.catalog = new BuildingCatalog();
    }

    // Coin management
    addCoins(amount) {
        this.coins += amount;
        console.log(`Added ${amount} coins. Balance: ${this.coins}`);
    }

    spendCoins(amount) {
        if (this.coins < amount) {
            throw new Error(`Insufficient coins. Need ${amount}, have ${this.coins}`);
        }
        this.coins -= amount;
        console.log(`Spent ${amount} coins. Balance: ${this.coins}`);
    }

    // Building management
    unlockBuilding(buildingId) {
        const building = this.catalog.getBuildingById(buildingId);
        if (!building) {
            throw new Error(`Building with id ${buildingId} not found`);
        }

        if (this.unlockedBuildings.some(b => b.id === buildingId)) {
            throw new Error(`Building ${building.name} is already unlocked`);
        }

        this.spendCoins(building.coinCost);
        this.unlockedBuildings.push(building);
        console.log(`Unlocked ${building.name}!`);
    }

    getAvailableBuildingsForSession(sessionLength) {
        return this.catalog.getAvailableBuildingsForSession(sessionLength, this.unlockedBuildings);
    }

    // Session management
    startFocusSession(buildingId, durationMinutes) {
        if (this.currentSession && this.currentSession.status === 'active') {
            throw new Error('Already have an active session');
        }

        // Validate duration (25 min to 120 min)
        if (durationMinutes < 25 || durationMinutes > 120) {
            throw new Error('Session duration must be between 25 and 120 minutes');
        }

        // Find building in available buildings
        const availableBuildings = this.getAvailableBuildingsForSession(durationMinutes);
        const building = availableBuildings.find(b => b.id === buildingId);
        
        if (!building) {
            throw new Error(`Building ${buildingId} is not available for ${durationMinutes}-minute sessions`);
        }

        this.currentSession = new FocusSession(this, building, durationMinutes);
        this.currentSession.start();
        
        return this.currentSession;
    }

    completeCurrentSession(customNote = '') {
        if (!this.currentSession || this.currentSession.status !== 'active') {
            throw new Error('No active session to complete');
        }

        const result = this.currentSession.complete();
        
        if (result.success) {
            this.addCoins(result.coinsEarned);
            
            // Set building metadata for placement
            result.building.setPlacementMetadata(result.sessionLength, customNote);
            
            // Building is now ready to be placed
            console.log(`${result.building.name} is ready to be placed in your city!`);
        }

        this.sessionHistory.push(this.currentSession);
        this.currentSession = null;
        
        return result;
    }

    cancelCurrentSession() {
        if (!this.currentSession || this.currentSession.status !== 'active') {
            throw new Error('No active session to cancel');
        }

        const result = this.currentSession.cancel();
        
        if (result.penalty && result.ruin) {
            // Place ruin randomly in city
            const placement = this.city.placeRuinRandomly(result.ruin);
            console.log(`Ruin placed at position (${placement.x}, ${placement.y})`);
        }

        this.sessionHistory.push(this.currentSession);
        this.currentSession = null;
        
        return result;
    }

    failCurrentSession() {
        if (!this.currentSession || this.currentSession.status !== 'active') {
            throw new Error('No active session to fail');
        }

        const result = this.currentSession.fail();
        
        if (result.ruin) {
            // Place ruin randomly in city
            const placement = this.city.placeRuinRandomly(result.ruin);
            console.log(`Ruin placed at position (${placement.x}, ${placement.y})`);
        }

        this.sessionHistory.push(this.currentSession);
        this.currentSession = null;
        
        return result;
    }

    // City management
    placeBuildingInCity(building, x, y, customNote = '') {
        try {
            this.city.placeBuilding(building, x, y, customNote);
            console.log(`Placed ${building.name} at position (${x}, ${y})`);
            return true;
        } catch (error) {
            console.error(`Failed to place building: ${error.message}`);
            return false;
        }
    }

    removeRuin(x, y) {
        const building = this.city.grid[x][y];
        if (!building || !building.isRuin) {
            throw new Error('No ruin at this position');
        }

        this.spendCoins(building.coinCost);
        this.city.removeBuilding(x, y);
        console.log(`Removed ruin ${building.name} for ${building.coinCost} coins`);
    }

    // Stats and info
    getStats() {
        const cityStats = this.city.getCityStats();
        const completedSessions = this.sessionHistory.filter(s => s.status === 'completed').length;
        const failedSessions = this.sessionHistory.filter(s => s.status === 'failed').length;
        
        return {
            username: this.username,
            coins: this.coins,
            unlockedBuildings: this.unlockedBuildings.length,
            totalSessions: this.sessionHistory.length,
            completedSessions: completedSessions,
            failedSessions: failedSessions,
            successRate: completedSessions / Math.max(1, this.sessionHistory.length),
            city: cityStats,
            currentSession: this.currentSession ? this.currentSession.getSessionInfo() : null
        };
    }

    printCityGrid() {
        console.log('\n=== CITY GRID ===');
        for (let y = 0; y < this.city.gridSize; y++) {
            let row = '';
            for (let x = 0; x < this.city.gridSize; x++) {
                const building = this.city.grid[x][y];
                if (!building) {
                    row += '[ ]';
                } else if (building.isRuin) {
                    row += '[R]';
                } else {
                    row += '[B]';
                }
            }
            console.log(row);
        }
        console.log('Legend: [ ] = Empty, [B] = Building, [R] = Ruin\n');
    }
}

// Export classes for testing/usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        User,
        Building,
        Ruin,
        BuildingCatalog,
        City,
        FocusSession
    };
}

// Demo Usage
console.log('=== FOCUS PROTO DEMO ===\n');

// Create a new user
const user = new User('TestUser');
console.log(`Created user: ${user.username} with ${user.coins} coins\n`);

// Check available buildings for different session lengths
console.log('Available buildings for 25-minute session:');
user.getAvailableBuildingsForSession(25).forEach(b => 
    console.log(`- ${b.name} (${b.type})`));

console.log('\nAvailable buildings for 60-minute session:');
user.getAvailableBuildingsForSession(60).forEach(b => 
    console.log(`- ${b.name} (${b.type})`));

// Unlock a premium building
console.log('\n--- Unlocking Premium Building ---');
try {
    user.unlockBuilding('mansion');
} catch (error) {
    console.log(`Error: ${error.message}`);
}

// Start and complete a focus session
console.log('\n--- Starting Focus Session ---');
const session = user.startFocusSession('house_basic', 25);
console.log('Session started successfully');

// Simulate completing the session
console.log('\n--- Completing Session ---');
const result = user.completeCurrentSession('My first building!');

// Place the earned building
if (result.success) {
    user.placeBuildingInCity(result.building, 5, 5, 'My first building!');
}

// Start another session and fail it to demonstrate ruins
console.log('\n--- Demonstrating Failed Session ---');
const failedSession = user.startFocusSession('shop_small', 30);
user.failCurrentSession(); // This will place a ruin

// Show city grid
user.printCityGrid();

// Show user stats
console.log('=== USER STATS ===');
console.log(JSON.stringify(user.getStats(), null, 2));

console.log('\n=== DEMO COMPLETE ===');
console.log('Focus Proto OOP implementation is working! 🏗️');