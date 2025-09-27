import { StyleSheet, View } from 'react-native';
import FocusTimer from '../../components/FocusTimer';

export default function SessionScreen() {
  return (
    <View style={styles.container}>
      <FocusTimer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});
