import { Tabs } from "expo-router";
import TabBar from "@/components/common/TabBar";

export default function TabsLayout() {
  return (
  <Tabs 
      tabBar={props => <TabBar {...props} />}
    >
    <Tabs.Screen
      name="doctorpatientsscreen"
      options={{
        headerShown:false,
        title: 'Patients'
    }}
    />
    <Tabs.Screen
      name="doctorreportsscreen"
      options={{
        headerShown:false,
        title: 'Reports'
    }}
    />
    <Tabs.Screen
      name="doctorsettingsscreen"
      options={{
        headerShown:false, 
        title: 'Settings'
    }}
    />
    
  </Tabs>
  )
}
