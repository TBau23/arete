import { StyleSheet, Text, View } from 'react-native';

export default function CityScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My City</Text>
      <Text>Your city grid will be displayed here</Text>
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
