import { View, Text, StyleSheet } from 'react-native'
import React from 'react'
import {BottomTabBarProps} from '@react-navigation/bottom-tabs'
import { PlatformPressable } from '@react-navigation/elements'
import { useLinkBuilder } from '@react-navigation/native'
import Feather from '@expo/vector-icons/Feather'
import MaterialIcons from '@expo/vector-icons/MaterialIcons'

type IconProps = {
  color: string;
  size?: number;
};

type IconMap = {
  // Patient screens
  monitoringscreen: (props: IconProps) => React.JSX.Element;
  historyscreen: (props: IconProps) => React.JSX.Element;
  settingsscreen: (props: IconProps) => React.JSX.Element;
  // Relative screens
  relativemonitorscreen: (props: IconProps) => React.JSX.Element;
  relativealertsscreen: (props: IconProps) => React.JSX.Element;
  relativesettingsscreen: (props: IconProps) => React.JSX.Element;
  // Doctor screens
  doctorpatientsscreen: (props: IconProps) => React.JSX.Element;
  doctorreportsscreen: (props: IconProps) => React.JSX.Element;
  doctorsettingsscreen: (props: IconProps) => React.JSX.Element;
};

const TabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {

    const icons: IconMap = {
      // Patient screens
      monitoringscreen: (props) => <Feather name="activity" size={26} {...props} />,
      historyscreen: (props) => <MaterialIcons name="history" size={26} {...props} />,
      settingsscreen: (props) => <Feather name="settings" size={26} {...props} />,
      
      // Relative screens
      relativemonitorscreen: (props) => <Feather name="activity" size={26} {...props} />,
      relativealertsscreen: (props) => <Feather name="bell" size={26} {...props} />,
      relativesettingsscreen: (props) => <Feather name="settings" size={26} {...props} />,
      
      // Doctor screens
      doctorpatientsscreen: (props) => <Feather name="users" size={26} {...props} />,
      doctorreportsscreen: (props) => <Feather name="file-text" size={26} {...props} />,
      doctorsettingsscreen: (props) => <Feather name="settings" size={26} {...props} />,
    }


    const primaryColor='#007AFF'
    const greyColor='#222'
    const { buildHref } = useLinkBuilder();
    
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name;

        if(['_sitemap','+not-found'].includes(route.name)) return null;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <PlatformPressable
            key={route.name}
            href={buildHref(route.name, route.params)}
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabBarItem}
          >
            {/* ✅ Type-safe icon rendering */}
            {icons[route.name as keyof IconMap]?.({
              color: isFocused ? primaryColor : greyColor
            })}

            <Text style={{ 
                color: isFocused ? primaryColor : greyColor,
                fontSize: 11
            }}>
              {typeof label === 'string' ? label : route.name}
            </Text>
          </PlatformPressable>
        );
      })}
    </View>
  )
}

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        bottom: 25,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#eef1f1',
        marginHorizontal: 20,
        paddingVertical: 15,
        borderRadius: 25,
        borderCurve: 'continuous',
        shadowColor: 'black',
        shadowOffset: {width: 0, height: 10},
        shadowRadius: 10,
        shadowOpacity: 0.1
    },
    tabBarItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4
    }
})

export default TabBar