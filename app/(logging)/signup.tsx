import { View, Text, Pressable, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { ArrowLeft,Shield } from "lucide-react-native";
import { InputBoxWithLabel } from "@/components/common/InputBoxWithLabel";
import { PrimaryButton } from "@/components/common/PrimaryButton";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useState } from "react";
import { account } from "@/lib/appwrite";
import { ID } from "react-native-appwrite";
import { useAppDispatch } from "@/store/hooks";
import { setUserDetails } from "@/store/slices/userSlice";
import { setSignupMode } from "@/store/slices/authSlice";

export default function SignUp() {
  type user = {
    email: string,
    fullName: string,
    age: number | null,
    emergencyContactName: string,
    emergencyContactPhone: string
  }
  const [email,setEmail] = useState<user["email"]>("")
  const [fullName,setFullName] = useState<user['fullName']>("")
  const [age,setAge] = useState<user['age']>(null)
  const [emergencyContactName,setEmergencyContactName] = useState<user['emergencyContactName']>("")
  const [emergencyContactPhone,setEmergencyContactPhone] = useState<user['emergencyContactPhone']>("")
  const [errorMsg,setErrorMsg] = useState({
    email: "",
    fullName: "",
    age: "",
    emergencyContactName: "",
    emergencyContactPhone: ""
  })
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch()

  const handleInputCheck = () => {
    let newErrors = {
      email: "",
      fullName: "",
      age: "",
      emergencyContactName: "",
      emergencyContactPhone: ""
    };

    if(email===""){
      newErrors.email="Email ID is required"
    } else{
      let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(email)) {
      newErrors.email="Please enter a valid email"
    }}

    if(fullName===""){
      newErrors.fullName="Full Name is required"
    }

    if(age===null){
      newErrors.age="Age is required"
    }else if(age<20 || age>80) {
      newErrors.age="Age must be between 20-80"
    }
    
    if(emergencyContactName===""){
      newErrors.emergencyContactName="Emergency Contact Name is required"
    }

    if(emergencyContactPhone===""){
      newErrors.emergencyContactPhone="Emergency Contact Number is required"
    }else if(emergencyContactPhone.length!==10){
      newErrors.emergencyContactPhone="Please enter a valid Phone Number"
    }

    setErrorMsg(newErrors);
    const hasErrors = Object.values(newErrors).some(error => error !== "");
    return !hasErrors;
  }

  const handleSubmit = async () => {
    dispatch(setSignupMode(true))
    if(!handleInputCheck()){
      return;
    }
    setLoading(true)
    try{
      const token = await account.createEmailToken({
        userId:ID.unique(),
        email})

        dispatch(setUserDetails({
          userId: token.userId,
          email,
          fullName,
          age,
          emergencyContactName,
          emergencyContactPhone
        }))
        router.replace("/(logging)/otpverification")
    }
    catch(error){
      console.error(error)
    }
    finally{
      setLoading(false)
    }

  }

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

      {/* Your signup content */}
      <KeyboardAwareScrollView
        className="flex-1 px-8"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form fields here */}
        <Text className="text-3xl mb-2 text-gray-900 font-bold">
            Create Account
        </Text>
        <Text className="text-gray-500 mb-8 font-medium">
            Join CardioRaksha for real-time heart monitoring
        </Text>

        {/* Email Input */}
        <InputBoxWithLabel
          label="Email ID"
          type="email"
          required
          onChangeText={setEmail}
          placeholder="Enter Email ID"
          error={errorMsg.email}
        />

        {/* Full Name */}
        <InputBoxWithLabel
          label="Full Name"
          type="text"
          required
          onChangeText={setFullName}
          placeholder="Enter your name"
          error={errorMsg.fullName}
        />

        {/* Age */}
        <InputBoxWithLabel
          label="Age"
          type="age"
          required
          onChangeText={(text) => setAge(parseInt(text))}
          placeholder="Enter your Age"
          minValue={20}
          maxValue={80}
          error={errorMsg.age}
        />

        {/* Emergeny Contact Name */}
        <InputBoxWithLabel
          label="Emergeny Contact Name"
          type="text"
          required
          onChangeText={setEmergencyContactName}
          error={errorMsg.emergencyContactName}
        />

        {/* Emergency Contact Phone */}
        <InputBoxWithLabel
          label="Emergeny Contact Phone"
          type="phone"
          required
          onChangeText={(text) => setEmergencyContactPhone(text.replace(/\D/g, ''))}
          error={errorMsg.emergencyContactPhone}
        />

        <View className="mb-6">
            <PrimaryButton
             fullWidth
              onPress={handleSubmit} 
            >
            {loading?'Sending OTP...':'Create Account & Send OTP'}
            </PrimaryButton>
        </View>

        <View className="flex-row items-center gap-2 p-4 bg-sky-200 rounded-xl">
          <Shield className="w-5 h-5 text-[#007AFF] flex-shrink-0" />
          <Text className="text-xs text-gray-700 ">
            Your data is encrypted and secure. We never share your personal information.
          </Text>
        </View>

      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
