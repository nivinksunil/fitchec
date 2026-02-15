// Main Navigation Structure
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/theme';
import ARTryOnScreen from '../screens/ar/ARTryOnScreen';
import AddItemScreen from '../screens/main/AddItemScreen';
import CommentsScreen from '../screens/main/CommentsScreen';
import CreatePostScreen from '../screens/main/CreatePostScreen';
import HomeScreen from '../screens/main/HomeScreen';
import ItemDetailsScreen from '../screens/main/ItemDetailsScreen';
import TrendingScreen from '../screens/main/TrendingScreen';
import WardrobeScreen from '../screens/main/WardrobeScreen';
import ProfileStackNavigator from './ProfileNavigator';
import StyleNavigator from './StyleNavigator';


const Tab = createBottomTabNavigator();
const WardrobeStack = createNativeStackNavigator();
const TrendingStack = createNativeStackNavigator();

function WardrobeStackNavigator() {
    return (
        <WardrobeStack.Navigator screenOptions={{ headerShown: false }}>
            <WardrobeStack.Screen name="WardrobeList" component={WardrobeScreen} />
            <WardrobeStack.Screen name="AddItem" component={AddItemScreen} />
            <WardrobeStack.Screen name="ItemDetails" component={ItemDetailsScreen} />
            <WardrobeStack.Screen name="TryOn" component={ARTryOnScreen} />
        </WardrobeStack.Navigator>
    );
}

function TrendingStackNavigator() {
    return (
        <TrendingStack.Navigator screenOptions={{ headerShown: false }}>
            <TrendingStack.Screen name="TrendingFeed" component={TrendingScreen} />
            <TrendingStack.Screen name="CreatePost" component={CreatePostScreen} />
            <TrendingStack.Screen name="Comments" component={CommentsScreen} />
        </TrendingStack.Navigator>
    );
}

export default function MainNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: COLORS.black,
                tabBarInactiveTintColor: COLORS.textLight,
                tabBarStyle: {
                    borderTopWidth: 0.5,
                    borderTopColor: COLORS.border,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;
                    if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
                    else if (route.name === 'Wardrobe') iconName = focused ? 'shirt' : 'shirt-outline';
                    else if (route.name === 'AR') iconName = focused ? 'camera' : 'camera-outline';
                    else if (route.name === 'Trending') iconName = focused ? 'flame' : 'flame-outline';
                    else if (route.name === 'Generator') iconName = focused ? 'sparkles' : 'sparkles-outline';
                    else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Wardrobe" component={WardrobeStackNavigator} />
            <Tab.Screen
                name="AR"
                component={ARTryOnScreen}
                options={{ tabBarLabel: 'Try-On' }}
            />
            <Tab.Screen
                name="Generator"
                component={StyleNavigator}
                options={{ tabBarLabel: 'Stylist' }}
            />
            <Tab.Screen name="Trending" component={TrendingStackNavigator} />
            <Tab.Screen name="Profile" component={ProfileStackNavigator} />
        </Tab.Navigator>
    );
}
