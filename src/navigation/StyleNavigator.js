import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OutfitRecommendationScreen from '../screens/style/OutfitRecommendationScreen';
import SavedOutfitsScreen from '../screens/style/SavedOutfitsScreen';
import StyleEntryScreen from '../screens/style/StyleEntryScreen';
import StyleInputScreen from '../screens/style/StyleInputScreen';

const Stack = createNativeStackNavigator();

export default function StyleNavigator() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="StyleEntry" component={StyleEntryScreen} />
            <Stack.Screen name="StyleInput" component={StyleInputScreen} />
            <Stack.Screen name="OutfitRecommendation" component={OutfitRecommendationScreen} />
            <Stack.Screen name="SavedOutfits" component={SavedOutfitsScreen} />
        </Stack.Navigator>
    );
}
