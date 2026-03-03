import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UserDetails {
    userId: string;
    email: string;
    fullName: string;
    age: number | null;
    emergencyContactName: string;
    emergencyContactPhone: string;
}

type UserState = UserDetails & {
    userRole: 'patient' | 'relative' | 'doctor' | null;
}

const initialState: UserState = {
    userId: "",
    email: "",
    fullName: "",
    age: null,
    emergencyContactName: "",
    emergencyContactPhone: "",
    userRole: null,
}

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setRole: (state, action: PayloadAction<'patient' | 'relative' | 'doctor'>) => {
            state.userRole = action.payload;
        },
        setUserDetails: (state,action: PayloadAction<UserDetails>) => {
            const {
                userId,
                email,
                fullName,
                age,
                emergencyContactName,
                emergencyContactPhone
            } = action.payload
            state.userId = userId
            state.email = email
            state.fullName = fullName
            state.age = age
            state.emergencyContactName = emergencyContactName
            state.emergencyContactPhone = emergencyContactPhone
        },
        logout: (state) => {
            state.userId = ""
            state.email = ""
            state.fullName = ""
            state.age = null
            state.emergencyContactName = ""
            state.emergencyContactPhone = ""
            state.userRole = null
        },
        setEmail: (state,action: PayloadAction<string>) => {
            state.email = action.payload
        },
        setTempUserId: (state,action: PayloadAction<string>) => {
            state.userId=action.payload
        },
    }
});

export const { setRole, setUserDetails, logout, setEmail, setTempUserId } = userSlice.actions;
export default userSlice.reducer;