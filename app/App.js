import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button } from 'react-native';
import useFocusStore, { SESSION_STATUS } from './src/store/useFocusStore';

export default function App() {
  const coins = useFocusStore((state) => state.user.coins);
  const sessionStatus = useFocusStore((state) => state.session.status);
  const pendingReward = useFocusStore((state) => state.buildings.pendingReward);
  const sessionHistory = useFocusStore((state) => state.sessionHistory);

  const addCoins = useFocusStore((state) => state.addCoins);
  const startSession = useFocusStore((state) => state.startSession);
  const completeSession = useFocusStore((state) => state.completeSession);
  const resetSession = useFocusStore((state) => state.resetSession);

  const handleStartSession = () => {
    try {
      startSession({ buildingId: 'house_basic', durationMinutes: 25 });
    } catch (error) {
      console.warn(error.message);
    }
  };

  const handleCompleteSession = () => {
    try {
      completeSession({ reward: 'house_basic' });
    } catch (error) {
      console.warn(error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Focus City Builder Prototype</Text>
      <Text style={styles.label}>Coins: {coins}</Text>
      <Text style={styles.label}>Session status: {sessionStatus}</Text>
      <Text style={styles.label}>Pending reward: {pendingReward || 'None'}</Text>
      <Text style={styles.label}>Sessions logged: {sessionHistory.length}</Text>

      <View style={styles.row}>
        <Button title="Add 10 coins" onPress={() => addCoins(10)} />
      </View>

      <View style={styles.row}>
        <Button title="Start session" onPress={handleStartSession} />
        <View style={styles.spacer} />
        <Button
          title="Complete session"
          onPress={handleCompleteSession}
          disabled={sessionStatus !== SESSION_STATUS.ACTIVE}
        />
      </View>

      <View style={styles.row}>
        <Button title="Reset session" onPress={resetSession} />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  spacer: {
    width: 12,
  },
});
