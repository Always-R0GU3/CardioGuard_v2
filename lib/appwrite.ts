import {Account,Client,Databases} from 'react-native-appwrite'

export const client = new Client()
    .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!)
    .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
    .setPlatform(process.env.EXPO_PUBLIC_APPWRITE_PLATFORM!);

export const account = new Account(client);
export const databases = new Databases(client);
export const DATABASE_ID = "698de639001c5220983f"
export const COLLECTIONS = {
    USER_PROFILES: "user_profiles",
    ECG_DATA: "ecg_data",
    ALERTS: "alerts"
}