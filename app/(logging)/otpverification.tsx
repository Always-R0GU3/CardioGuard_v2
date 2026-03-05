import { OTPInput } from "@/components/common/OTPInput";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import { account, COLLECTIONS, DATABASE_ID, databases } from "@/lib/appwrite";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setLoggedIn } from "@/store/slices/authSlice";
import { setRole, setUserDetails } from "@/store/slices/userSlice";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useState, useEffect } from "react";
import { View, Pressable, Text, StatusBar } from "react-native";
import { Query } from "react-native-appwrite";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Otpverification(){
    const dispatch = useAppDispatch()
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(45);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const isSignup = useAppSelector((state) =>  state.auth.isSignup)
    const userId = useAppSelector((state) => state.user.userId)
    const email = useAppSelector((state) => state.user.email)
    const fullName = useAppSelector((state) => state.user.fullName)
    const age = useAppSelector((state) => state.user.age)
    const emergencyContactName = useAppSelector((state) => state.user.emergencyContactName)
    const emergencyContactPhone = useAppSelector((state) => state.user.emergencyContactPhone)

    useEffect(() => {
        if (timer > 0) {
        const interval = setInterval(() => {
            setTimer((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(interval);
        }
    }, [timer]);

    const handleOTPVerify = async () => {
        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }
        setLoading(true);
        setError('');

        try {
            // Verify OTP and create session
            const session = await account.createSession({
            userId,
            secret: otp
        });
            console.log('Session created:', session);

            if(isSignup){
                dispatch(setLoggedIn())
                await account.updateName({name: fullName});
                dispatch(setRole('patient'));
                await databases.createDocument(
                          DATABASE_ID,
                          COLLECTIONS.USER_PROFILES,
                          userId,
                          {
                            userId,
                            email,
                            fullName,
                            age,
                            role: "patient",
                            emergencyContactName,
                            emergencyContactPhone
                          }
                        )
                router.replace("/onboarding")
            }
            else{
                const profiles = await databases.listDocuments({
                    databaseId: DATABASE_ID,
                    collectionId: COLLECTIONS.USER_PROFILES,
                    queries: [
                        Query.equal('email',email as string),
                        Query.limit(1)
                    ]
                })

                if(profiles.documents.length===0){
                    setError("Account not found. Please sign up first.")
                }

                const profile = profiles.documents[0];
                const userDetails = {
                    userId: profile.userId,
                    email: profile.email || email,  // Fallback to stored email
                    fullName: profile.fullName || fullName,
                    age: profile.age,
                    emergencyContactName: profile.emergencyContactName,
                    emergencyContactPhone: profile.emergencyContactPhone
                };

                dispatch(setUserDetails(userDetails));
                dispatch(setRole(profile.role as 'patient' | 'relative' | 'doctor'));

                dispatch(setLoggedIn());

                router.replace("/onboarding");
            }
        } catch(error:any) {
            setError('Invalid OTP. Please try again.');
            console.error(error.message)
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            <StatusBar barStyle="dark-content" />
            {/* Back Button */}
            <View className="px-4 py-4">
                <Pressable 
                    onPress={() => router.back()}
                    className="flex-row items-center gap-1"
                >
                    <ArrowLeft size={28} color="#007AFF" />
                    <Text className="text-[#007AFF] text-xl">Back</Text>
                </Pressable>
            </View>

            <View className="pl-8 pt-4">
                <Text className="text-4xl mb-2 text-gray-900 font-semibold">
                    Enter verification code
                </Text>
                <View className="text-gray-500 mb-8 font-medium pt-3">
                    <Text>
                        We sent a 6-digit code to
                    </Text>
                    <Text>{email}</Text>
                </View>
            </View>

            <View className="pt-12">
                <OTPInput 
                    length={6} 
                    value={otp} 
                    onChange={setOtp} 
                />
            </View>

            <View className="pt-12">
                <Text 
                    className="text-[#007AFF] text-center font-semibold text-lg disabled:text-gray-400"
                    onPress={() => setTimer(45)}
                    disabled={timer > 0}
                    
                >
                    {timer > 0 ? `Resend OTP (${timer}s)` : 'Resend OTP'}
                </Text>
            </View>

            <View className="pt-12">
                <Text 
                    className="text-[#007AFF] text-center font-semibold text-lg"
                    onPress={() => router.back()}
                >
                    Wrong Email ID? Change
                </Text>
            </View>

            {error?(
                <Text className="text-red-600 text-center mt-4 font-medium">
                    {error}
                </Text>
            ):null}

            <View className="px-8 items-center pt-12">
                <PrimaryButton
                    onPress={handleOTPVerify}
                    fullWidth
                    disabled={loading || otp.length !== 6}
                >
                    Verify & Continue
                </PrimaryButton>
            </View>
            
        </SafeAreaView>
    )
}