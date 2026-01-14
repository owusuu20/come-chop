import {
    Pressable,
    Text,
    View,
    Image,
    TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlatList } from "react-native";
import { offers, images } from "@/constants";
import { Fragment } from "react";
import cn from "clsx";
import CartButton from "@/components/CartButton";
import useAuthStore from "@/store/auth.store";

export default function Index() {
    const {user} = useAuthStore();

    console.log("USER:", JSON.stringify(user, null, 2));
    return (
        <SafeAreaView className="flex-1 bg-white">
            <FlatList
                data={offers}
                keyExtractor={(item, index) => `${item.title}-${index}`}
                contentContainerClassName="pb-28 px-5"
                renderItem={({ item, index }) => {
                    const isEven = index % 2 === 0;

                    return (
                        <View>
                            <Pressable
                                className={cn(
                                    "w-full h-48 my-3 rounded-xl overflow-hidden shadow-lg flex items-center gap-5",
                                    isEven ? "flex-row-reverse" : "flex-row"
                                )}
                                style={{ backgroundColor: item.color }}
                                android_ripple={{ color: "#ffff22" }}
                            >
                                {() => (
                                    <Fragment>
                                        {/* IMAGE */}
                                        <View className="h-full w-1/2">
                                            <Image
                                                source={item.image}
                                                className="size-full"
                                                resizeMode="contain"
                                            />
                                        </View>

                                        {/* TEXT CONTENT */}
                                        <View
                                            className={cn(
                                                "flex-1 justify-between",
                                                isEven ? "pl-8" : "pr-10"
                                            )}
                                        >
                                            <Text
                                                className="h1-bold text-white leading-tight"
                                                numberOfLines={3}
                                                ellipsizeMode="tail"
                                            >
                                                {item.title}
                                            </Text>

                                            <Image
                                                source={images.arrowRight}
                                                className="size-10"
                                                resizeMode="contain"
                                                tintColor="#ffffff"
                                            />
                                        </View>
                                    </Fragment>
                                )}
                            </Pressable>
                        </View>
                    );
                }}
                ListHeaderComponent={() => (
                    <View className="flex-row justify-between w-full my-5">
                        <View>
                            <Text className="small-bold text-primary">DELIVER TO</Text>

                            <TouchableOpacity className="flex-row items-center gap-x-1 mt-0.5">
                                <Text className="paragraph-bold text-dark-100">
                                    Ghana
                                </Text>
                                <Image
                                    source={images.arrowDown}
                                    className="size-3"
                                    resizeMode="contain"
                                />
                            </TouchableOpacity>
                        </View>

                        <CartButton />
                    </View>
                )}
            />
        </SafeAreaView>
    );
}
