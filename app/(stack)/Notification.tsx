import { Text, View } from "react-native";
import { Colors } from "../../constants/theme";

export default function Notification() {
  return (
    <View
      className="flex-1 items-center justify-center gap-2"
      style={{ backgroundColor: Colors.background }}
    >
      <Text className="text-2xl font-bold">No Notification</Text>
    </View>
  );
}
