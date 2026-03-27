import { View, Text, Pressable, StatusBar} from "react-native";
import { Shield, Activity } from "lucide-react-native";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import { InputBoxWithLabel } from "@/components/common/InputBoxWithLabel";
import { router } from "expo-router";
import { account } from "@/lib/appwrite";
import { ID } from "react-native-appwrite";
import { useState } from "react";
import { useAppDispatch } from "@/store/hooks";
import { setSignupMode } from "@/store/slices/authSlice";
import { setEmail, setTempUserId } from "@/store/slices/userSlice";

export default function SignIn(){
  const [loading, setLoading] = useState(false);
  const [email,setEmailInput] = useState("")
  const [errorMsg,setErrorMsg] = useState("")
  const dispatch = useAppDispatch()

  const handleInputCheck = () => {
    let error = "";
    if(email===""){
      error="Email ID is required"
    } else{
      let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(email)) {
      error="Please enter a valid email"
    }}

    setErrorMsg(error); // Update state for the UI
    return error === "";
  }

  const handleSignIn = async() => {
    dispatch(setSignupMode(false))
    if(!handleInputCheck()){
      return;
    }

    setLoading(true); 
    dispatch(setEmail(email))

    try{
      const token = await account.createEmailToken({
        userId: ID.unique(),
        email
      })
      dispatch(setTempUserId(token.userId))
      router.push('/otpverification')
    } catch{
      setErrorMsg("No account found with this email.");
    } finally{
      setLoading(false)
    }
  }

  return (
  <View className="h-screen bg-white px-8 flex flex-col"> 
    {/* TODO: Add dark:bg-gray-900 */}
    <StatusBar barStyle="dark-content" />
    {/* Main Content - Flex 1 to push footer down */}
    <View className="flex-1 justify-center">
      {/* Shield Icon */}
      <View className="flex items-center justify-center mb-8">
        <View className="relative w-16 h-16">  
          <Shield size={64} color="#007AFF" />
          <View className="absolute top-1.5 left-2 right-0 bottom-0 items-center justify-center">  
            <Activity size={32} color="#00D4AA" />
          </View>
        </View>
      </View>

      {/* Title */}
      <Text className="text-3xl text-center mb-2 text-gray-900">  
        Welcome back to
      </Text>
      <Text className="text-4xl text-center mb-12 text-[#007AFF]">
        CardioRaksha
      </Text>

      {/* Email ID Input */}
        <InputBoxWithLabel
          label="Email ID"
          type="email"
          required
        //   value={phone}
          onChangeText={(text) => setEmailInput(text)}
          placeholder="Enter Email ID"
          error={errorMsg}
        />

      {/* Send OTP Button */}
      <View className="mb-6">
        <PrimaryButton
         fullWidth
         onPress={handleSignIn}
         disabled={loading}
        >
          {loading ? "Generating OTP..." : "Send OTP"}
        </PrimaryButton>
      </View>

      {/* Sign Up Link */}
      <View className="mb-6">
        <Text className="text-center text-gray-600">
          Don&apos;t have an account?{' '}
          <Text 
            className="text-[#007AFF]"
            onPress={() => router.push('/signup')}
          >
            Sign Up
          </Text>
        </Text>
      </View>

      {/* Skip Demo Toggle */}
      <View className="flex-row items-center justify-center gap-2">
        {/* <Switch 
          id="skip-demo"
          trackColor={{ false: '#d1d5db', true: '#007AFF' }}
          thumbColor="#ffffff"
          value={skipDemo} 
          onValueChange={setSkipDemo}
         /> */}
        <Pressable onPress={() => router.replace("/(tabs)/monitoringscreen")}>
          {/* /(tabs)/monitoringscreen */}
          <Text className="text-xl text-[#007AFF]">
            Skip for demo
          </Text>
        </Pressable>
      </View>
    </View>

    {/* Footer - Terms */}
    <View className="pb-8">
      <Text className="text-center text-xs text-gray-500">
        By continuing, you agree to our Terms & Privacy Policy
      </Text>
    </View>
  </View>
);

}

