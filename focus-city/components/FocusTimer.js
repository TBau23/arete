import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const FocusTimer = () => {
  const [duration, setDuration] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isActive, setIsActive] = useState(false);
  const [sessionStatus, setSessionStatus] = useState('setup'); // 'setup', 'active', 'completed', 'failed'
  const [canCancel, setCanCancel] = useState(true);
  const [graceTimeLeft, setGraceTimeLeft] = useState(30);
  
  const intervalRef = useRef(null);
  const graceTimeoutRef = useRef(null);
  const graceIntervalRef = useRef(null);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Duration options (25 min to 120 min)
  const durationOptions = [0.5,25, 30, 45, 60, 90, 120];

  // Start timer
  const startTimer = () => {
    setTimeLeft(duration * 60);
    setIsActive(true);
    setSessionStatus('active');
    setCanCancel(true);
    setGraceTimeLeft(30);

    // Grace period countdown
    graceIntervalRef.current = setInterval(() => {
      setGraceTimeLeft((time) => {
        if (time <= 1) {
          setCanCancel(false);
          clearInterval(graceIntervalRef.current);
          return 0;
        }
        return time - 1;
      });
    }, 1000);

    // Backup timeout in case interval fails
    graceTimeoutRef.current = setTimeout(() => {
      setCanCancel(false);
      clearInterval(graceIntervalRef.current);
    }, 30000);
  };

  // Complete session
  const completeSession = () => {
    setIsActive(false);
    setSessionStatus('completed');
    clearInterval(intervalRef.current);
    clearTimeout(graceTimeoutRef.current);
    clearInterval(graceIntervalRef.current);
    
    // Calculate coins earned
    const baseCoins = 10;
    const timeBonus = Math.floor(duration / 25) * 5;
    const coinsEarned = baseCoins + timeBonus;
    
    Alert.alert(
      'Session Complete! 🎉',
      `Great job! You earned ${coinsEarned} coins.\n\nYou can now place a building in your city!`,
      [{ text: 'Awesome!', onPress: resetTimer }]
    );
  };

  // Cancel session
  const cancelSession = () => {
    const handleCancel = () => {
      setIsActive(false);
      clearInterval(intervalRef.current);
      clearTimeout(graceTimeoutRef.current);
      clearInterval(graceIntervalRef.current);

      if (canCancel) {
        // Grace period cancellation
        setSessionStatus('setup');
        Alert.alert('Session Cancelled', 'No penalty - you cancelled within 30 seconds.');
        resetTimer();
      } else {
        // Late cancellation - penalty
        setSessionStatus('failed');
        Alert.alert(
          'Session Failed 💔',
          'You cancelled after the grace period. A ruin will be placed in your city.',
          [{ text: 'OK', onPress: resetTimer }]
        );
      }
    };

    Alert.alert(
      'Cancel Session?',
      canCancel 
        ? 'You can cancel without penalty (within grace period).'
        : 'Cancelling now will place a ruin in your city!',
      [
        { text: 'Keep Going', style: 'cancel' },
        { text: 'Cancel Session', style: 'destructive', onPress: handleCancel }
      ]
    );
  };

  // Reset timer
  const resetTimer = () => {
    setIsActive(false);
    setSessionStatus('setup');
    setTimeLeft(duration * 60);
    setCanCancel(true);
    clearInterval(intervalRef.current);
    clearTimeout(graceTimeoutRef.current);
    clearInterval(graceIntervalRef.current);
  };

  // Timer countdown effect
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            completeSession();
            return 0;
          }
          return time - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isActive, timeLeft]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearTimeout(graceTimeoutRef.current);
      clearInterval(graceIntervalRef.current);
    };
  }, []);

  return (
    <View style={styles.container}>
      {sessionStatus === 'setup' && (
        <>
          <Text style={styles.title}>Focus Session</Text>
          
          {/* Duration Selection */}
          <Text style={styles.label}>Select Duration:</Text>
          <View style={styles.durationContainer}>
            {durationOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.durationButton,
                  duration === option && styles.durationButtonActive
                ]}
                onPress={() => {
                  setDuration(option);
                  setTimeLeft(option * 60);
                }}
              >
                <Text style={[
                  styles.durationText,
                  duration === option && styles.durationTextActive
                ]}>
                  {option}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Start Button */}
          <TouchableOpacity style={styles.startButton} onPress={startTimer}>
            <Ionicons name="play" size={24} color="white" />
            <Text style={styles.startButtonText}>Start Focus Session</Text>
          </TouchableOpacity>
        </>
      )}

      {sessionStatus === 'active' && (
        <>
          <Text style={styles.title}>Focus Time</Text>
          
          {/* Timer Display */}
          <View style={styles.timerContainer}>
            <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>
            <Text style={styles.durationLabel}>{duration} minute session</Text>
          </View>

          {/* Grace Period Indicator */}
          {canCancel && (
            <View style={styles.graceContainer}>
              <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
              <Text style={styles.graceText}>Grace period: {graceTimeLeft}s</Text>
            </View>
          )}

          {/* Cancel Button */}
          <TouchableOpacity 
            style={[styles.cancelButton, !canCancel && styles.cancelButtonDanger]} 
            onPress={cancelSession}
          >
            <Ionicons name="stop" size={20} color="white" />
            <Text style={styles.cancelButtonText}>Cancel Session</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#555',
  },
  durationContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 30,
  },
  durationButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    margin: 5,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  durationButtonActive: {
    backgroundColor: '#2f95dc',
    borderColor: '#2f95dc',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  durationTextActive: {
    color: 'white',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  timerText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#2f95dc',
    fontVariant: ['tabular-nums'],
  },
  durationLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
  graceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 20,
  },
  graceText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 5,
  },
  cancelButton: {
    backgroundColor: '#FF9800',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 20,
  },
  cancelButtonDanger: {
    backgroundColor: '#f44336',
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default FocusTimer;
