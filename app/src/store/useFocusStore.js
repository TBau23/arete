import { create } from 'zustand';

export const SESSION_STATUS = {
  IDLE: 'idle',
  SELECTING: 'selecting',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

const createInitialSession = () => ({
  status: SESSION_STATUS.IDLE,
  selectedBuildingId: null,
  durationMinutes: 25,
  startTimestamp: null,
  gracePeriodEndsAt: null,
  completedAt: null,
});

const createInitialCity = () => ({
  gridSize: 10,
  placements: [], // { id, buildingId, x, y, placedAt, note }
  ruins: [], // { id, x, y, placedAt }
});

const initialState = {
  user: {
    username: 'Player',
    coins: 0,
  },
  buildings: {
    catalog: [], // full list of building definitions
    unlockedIds: new Set(),
    pendingReward: null, // building earned from last successful session
  },
  session: createInitialSession(),
  city: createInitialCity(),
  sessionHistory: [], // { id, buildingId, durationMinutes, status, startedAt, completedAt }
};

export const useFocusStore = create((set, get) => ({
  ...initialState,

  resetState: () => set(() => ({
    ...initialState,
    session: createInitialSession(),
    city: createInitialCity(),
    buildings: {
      catalog: [],
      unlockedIds: new Set(),
      pendingReward: null,
    },
  })),

  setUsername: (username) => set((state) => ({
    user: { ...state.user, username },
  })),

  addCoins: (amount) => set((state) => ({
    user: { ...state.user, coins: state.user.coins + Math.max(0, amount) },
  })),

  spendCoins: (amount) => {
    const { user } = get();
    if (amount > user.coins) {
      throw new Error('Not enough coins');
    }

    set(() => ({
      user: { ...user, coins: user.coins - amount },
    }));
  },

  setBuildingCatalog: (catalog) => set((state) => ({
    buildings: { ...state.buildings, catalog },
  })),

  unlockBuilding: (buildingId) => set((state) => {
    if (state.buildings.unlockedIds.has(buildingId)) {
      return state;
    }

    const nextUnlocked = new Set(state.buildings.unlockedIds);
    nextUnlocked.add(buildingId);

    return {
      buildings: { ...state.buildings, unlockedIds: nextUnlocked },
    };
  }),

  queueBuildingReward: (reward) => set((state) => ({
    buildings: { ...state.buildings, pendingReward: reward },
  })),

  clearBuildingReward: () => set((state) => ({
    buildings: { ...state.buildings, pendingReward: null },
  })),

  startSession: ({ buildingId, durationMinutes, now = Date.now(), gracePeriodSeconds = 30 }) => {
    const { session } = get();
    if (session.status === SESSION_STATUS.ACTIVE) {
      throw new Error('Session already active');
    }

    set(() => ({
      session: {
        status: SESSION_STATUS.ACTIVE,
        selectedBuildingId: buildingId,
        durationMinutes,
        startTimestamp: now,
        gracePeriodEndsAt: now + gracePeriodSeconds * 1000,
        completedAt: null,
      },
    }));
  },

  markSessionSelecting: () => set((state) => ({
    session: { ...state.session, status: SESSION_STATUS.SELECTING },
  })),

  completeSession: ({ now = Date.now(), reward }) => {
    const { session } = get();

    if (session.status !== SESSION_STATUS.ACTIVE) {
      throw new Error('No active session to complete');
    }

    const completedSession = {
      id: `${session.startTimestamp}`,
      buildingId: session.selectedBuildingId,
      durationMinutes: session.durationMinutes,
      status: SESSION_STATUS.COMPLETED,
      startedAt: session.startTimestamp,
      completedAt: now,
    };

    set((state) => ({
      session: { ...state.session, status: SESSION_STATUS.COMPLETED, completedAt: now },
      sessionHistory: [...state.sessionHistory, completedSession],
      buildings: {
        ...state.buildings,
        pendingReward: reward || state.session.selectedBuildingId,
      },
    }));
  },

  failSession: ({ now = Date.now(), ruin }) => {
    const { session } = get();

    if (![SESSION_STATUS.ACTIVE, SESSION_STATUS.SELECTING].includes(session.status)) {
      throw new Error('No session to fail');
    }

    const failedSession = {
      id: `${session.startTimestamp || now}`,
      buildingId: session.selectedBuildingId,
      durationMinutes: session.durationMinutes,
      status: SESSION_STATUS.FAILED,
      startedAt: session.startTimestamp,
      completedAt: now,
    };

    set((state) => ({
      session: { ...createInitialSession(), status: SESSION_STATUS.FAILED },
      sessionHistory: [...state.sessionHistory, failedSession],
      city: {
        ...state.city,
        ruins: [...state.city.ruins, ruin],
      },
      buildings: {
        ...state.buildings,
        pendingReward: null,
      },
    }));
  },

  resetSession: () => set(() => ({
    session: createInitialSession(),
  })),

  placeBuilding: ({ placement }) => set((state) => ({
    city: {
      ...state.city,
      placements: [...state.city.placements, placement],
    },
    buildings: {
      ...state.buildings,
      pendingReward: null,
    },
  })),

  removePlacement: (placementId) => set((state) => ({
    city: {
      ...state.city,
      placements: state.city.placements.filter((item) => item.id !== placementId),
    },
  })),

  removeRuin: (ruinId) => set((state) => ({
    city: {
      ...state.city,
      ruins: state.city.ruins.filter((item) => item.id !== ruinId),
    },
  })),

  expandCity: (newSize) => set((state) => ({
    city: { ...state.city, gridSize: Math.max(state.city.gridSize, newSize) },
  })),
}));

export default useFocusStore;
