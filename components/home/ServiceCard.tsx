
import {
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
  
  import { COLORS } from '@/constants/colors';
  
  import GiftService from '../../assets/svg/gift-service.svg';
import ScooterService from '../../assets/svg/scooter-service.svg';
import TruckService from '../../assets/svg/truck-service.svg';
  
  type ServiceType = 'trucks' | 'bike' | 'rental';
  
  type ServiceCardProps = {
    title: string;
    subtitle: string;
    type: ServiceType;
    onPress: () => void;
  };
  
  type IconComponentProps = {
    width?: number;
    height?: number;
  };
  
  export default function ServiceCard({
    title,
    subtitle,
    type,
    onPress,
  }: ServiceCardProps) {
    const renderIcon = () => {
      switch (type) {
        case 'trucks':
          return <TruckService width={43} height={36} />;
  
        case 'bike':
          return <ScooterService width={43} height={36} />;
  
        case 'rental':
          return <GiftService width={39} height={39} />;
  
        default:
          return null;
      }
    };
  
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.iconContainer}>
          {renderIcon()}
        </View>
  
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
  
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </Pressable>
    );
  }
  
  const styles = StyleSheet.create({
    card: {
      flex: 1,
      minWidth: 0,
      minHeight: 96,
      backgroundColor: COLORS.surface,
      borderRadius: 17,
      paddingVertical: 9,
      paddingHorizontal: 3,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: COLORS.border,
    },
  
    iconContainer: {
      width: 59,
      height: 55,
      borderRadius: 15,
      backgroundColor: COLORS.accentLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
  
    title: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '700',
      color: COLORS.textPrimary,
      textAlign: 'center',
    },
  
    subtitle: {
      fontSize: 10,
      color: COLORS.textSecondary,
      textAlign: 'center',
      marginTop: 3,
    },
  
    pressed: {
      opacity: 0.75,
      transform: [{ scale: 0.97 }],
    },
  });
  