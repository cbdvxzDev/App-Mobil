import React from 'react';
import { StyleSheet, View, Text, Pressable, StatusBar, Dimensions } from 'react-native';
import { Link, Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

const { height } = Dimensions.get('window');
const isSmallDevice = height < 700;

export default function NotFoundScreen() {
  return (
    <>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1a1f36', '#0f1419']}
        style={styles.container}
      >
        <Stack.Screen 
          options={{ 
            headerShown: false,
          }} 
        />

        <View style={styles.backgroundCircle1} />
        <View style={styles.backgroundCircle2} />

        <View style={styles.content}>
  
          <View style={styles.iconContainer}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.iconGradient}
            >
              <Ionicons name="alert-circle" size={isSmallDevice ? 60 : 68} color="#fff" />
            </LinearGradient>
          </View>

   
          <Text style={styles.title}>404</Text>
          <View style={styles.titleUnderline} />

          <Text style={styles.subtitle}>
            Página no encontrada
          </Text>
          <Text style={styles.description}>
            La ruta que buscas no existe o ha sido movida
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="information-circle" size={18} color="#667eea" />
              <Text style={styles.infoText}>
                Verifica la URL o regresa al inicio
              </Text>
            </View>
          </View>

          <Link href="/" asChild>
            <Pressable style={styles.linkButton}>
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.linkGradient}
              >
                <Ionicons name="home" size={18} color="#fff" />
                <Text style={styles.linkText}>Volver al inicio</Text>
              </LinearGradient>
            </Pressable>
          </Link>

          <View style={styles.helpLinks}>
            <Link href="/(tabs)/explore" asChild>
              <Pressable style={styles.helpButton}>
                <Ionicons name="analytics" size={16} color="#667eea" />
                <Text style={styles.helpButtonText}>Actividad</Text>
              </Pressable>
            </Link>

            <Link href="/(tabs)/profile" asChild>
              <Pressable style={styles.helpButton}>
                <Ionicons name="person" size={16} color="#667eea" />
                <Text style={styles.helpButtonText}>Perfil</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundCircle1: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(102, 126, 234, 0.08)',
    top: -80,
    right: -80,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(118, 75, 162, 0.06)',
    bottom: 100,
    left: -60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  iconContainer: {
    marginBottom: isSmallDevice ? 20 : 24,
  },
  iconGradient: {
    width: isSmallDevice ? 100 : 120,
    height: isSmallDevice ? 100 : 120,
    borderRadius: isSmallDevice ? 50 : 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
    borderWidth: 3,
    borderColor: 'rgba(102, 126, 234, 0.3)',
  },

  title: {
    fontSize: isSmallDevice ? 64 : 72,
    fontWeight: '900',
    color: '#ffffff',
    marginBottom: 8,
    textShadowColor: 'rgba(102, 126, 234, 0.4)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 12,
  },
  titleUnderline: {
    width: 80,
    height: 3,
    backgroundColor: '#667eea',
    borderRadius: 2,
    marginBottom: isSmallDevice ? 12 : 16,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },


  subtitle: {
    fontSize: isSmallDevice ? 18 : 20,
    textAlign: 'center',
    color: '#ffffff',
    marginBottom: 8,
    fontWeight: '700',
  },
  description: {
    fontSize: isSmallDevice ? 13 : 14,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: isSmallDevice ? 20 : 24,
    lineHeight: 20,
    paddingHorizontal: 20,
  },


  infoCard: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: 16,
    padding: isSmallDevice ? 14 : 16,
    marginBottom: isSmallDevice ? 24 : 32,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.2)',
    width: '100%',
    maxWidth: 340,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: isSmallDevice ? 12 : 13,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 18,
    fontWeight: '500',
  },

  linkButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: isSmallDevice ? 20 : 24,
  },
  linkGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: isSmallDevice ? 14 : 16,
    paddingHorizontal: 28,
    gap: 8,
  },
  linkText: {
    fontSize: isSmallDevice ? 15 : 16,
    color: '#fff',
    fontWeight: '700',
  },


  helpLinks: {
    flexDirection: 'row',
    gap: 12,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 36, 54, 0.6)',
    paddingVertical: isSmallDevice ? 9 : 10,
    paddingHorizontal: isSmallDevice ? 14 : 16,
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  helpButtonText: {
    fontSize: isSmallDevice ? 12 : 13,
    color: '#667eea',
    fontWeight: '600',
  },
});