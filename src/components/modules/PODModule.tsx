
import React, {useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import Signature from 'react-native-signature-canvas';
import {createAppStyles} from '../../styles/AppStyles';
import {AppTheme, useSystemTheme} from '../../styles/Theme';

const PODModule = ({route, navigation}: any) => {
  const theme = useSystemTheme();
  const AppStyles = useMemo(() => createAppStyles(theme), [theme]);
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [signature, setSignature] = useState('');

  const signatureRef = useRef<any>(null);

  // Generate OTP
  const generateOtp = () => {
    const otpValue = '1234';
    setGeneratedOtp(otpValue);
    Alert.alert('OTP Generated', `OTP : ${otpValue}`);
  };

  // Signature captured
  const handleSignature = (signatureData: string) => {
    console.log('Signature captured successfully');
    setSignature(signatureData);
    Alert.alert('Success', 'Receiver signature captured successfully');
  };

  // Save signature
  const saveSignature = () => {
    if (!signatureRef.current) {
      Alert.alert('Error', 'Signature pad is not ready');
      return;
    }

    signatureRef.current.readSignature();
  };

  // Clear signature
  const clearSignature = () => {
    signatureRef.current?.clearSignature();
    setSignature('');
  };

  // Complete delivery
  const submitPOD = () => {
    if (!generatedOtp) {
      Alert.alert('Error', 'Please generate OTP first');
      return;
    }

    if (otp.trim() === '') {
      Alert.alert('Error', 'Please enter OTP');
      return;
    }

    if (otp !== generatedOtp) {
      Alert.alert('Error', 'Invalid OTP');
      return;
    }

    if (!signature) {
      Alert.alert('Error', 'Please capture signature');
      return;
    }

    navigation.navigate('DeliverySuccess', {
      item: {
        DocNo: route.params?.bookingNo,
        TruckNo: route.params?.truckNo,
        VendorName: route.params?.vendorName,
      },
    });
  };

  return (
    <View style={[styles.container, AppStyles.root]}>

      {/* OTP Verification */}
      <View style={[styles.card, AppStyles.card]}>
        <Text style={AppStyles.sectionTitle}>
          OTP Verification
        </Text>

        <TouchableOpacity
          style={[styles.otpButton, AppStyles.primaryButton]}
          onPress={generateOtp}>
          <Text style={AppStyles.buttonText}>
            GENERATE OTP
          </Text>
        </TouchableOpacity>

        <TextInput
          style={[styles.input, AppStyles.input]}
          placeholder="Enter OTP"
          keyboardType="numeric"
          value={otp}
          onChangeText={setOtp}
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      {/* Receiver Signature */}
      <View style={[styles.card, AppStyles.card]}>
        <Text style={AppStyles.sectionTitle}>
          Receiver Signature
        </Text>

        {/* Signature Canvas */}
        <View style={styles.signatureContainer}>
          <Signature
            ref={signatureRef}
            onOK={handleSignature}
            onEmpty={() => {
              Alert.alert('Error', 'Please provide a signature');
            }}
            descriptionText="Sign above"
            clearText="Clear"
            confirmText="Save"
            webStyle={`
              .m-signature-pad {
                box-shadow: none;
                border: none;
                height: 100%;
              }

              .m-signature-pad--body {
                border: 1px solid #cccccc;
              }

              .m-signature-pad--footer {
                display: none;
              }

              html, body {
                width: 100%;
                height: 100%;
                margin: 0;
                padding: 0;
              }
            `}
            backgroundColor="#FFFFFF"
            penColor="#000000"
            imageType="image/png"
            style={{width: '100%', height: 230}}
          />
        </View>

        {/* Save and Clear Buttons */}
        <View style={styles.buttonRow}>

          <TouchableOpacity
            style={[
              styles.actionButton,
              AppStyles.primaryButton,
              AppStyles.successButton,
            ]}
            onPress={saveSignature}>
            <Text style={AppStyles.buttonText}>
              SAVE
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              AppStyles.primaryButton,
              AppStyles.dangerButton,
            ]}
            onPress={clearSignature}>
            <Text style={AppStyles.buttonText}>
              CLEAR
            </Text>
          </TouchableOpacity>

        </View>

        {/* Complete Delivery */}
        <TouchableOpacity
          style={[styles.submitButton, AppStyles.primaryButton]}
          onPress={submitPOD}>
          <Text style={AppStyles.buttonText}>
            COMPLETE DELIVERY
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default PODModule;

function createStyles(theme: AppTheme) {
  return StyleSheet.create({

    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
      padding: 15,
    },

    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 20,
      padding: 18,
      marginBottom: 15,
      elevation: 5,
    },

    otpButton: {
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },

    input: {
      marginTop: 15,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: 15,
      height: 55,
      fontSize: 16,
    },

    signatureContainer: {
      height: 230,
      width: '100%',
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
    },

    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 15,
      marginBottom: 25,
    },

    actionButton: {
      width: 110,
      height: 45,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
      marginHorizontal: 8,
    },

    submitButton: {
      height: 55,
      borderRadius: 12,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 4,
    },

  });
}
