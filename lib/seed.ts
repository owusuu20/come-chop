// seed.ts
import { ID } from "react-native-appwrite";
import { databases, appwriteConfig } from "./appwrite";
import dummyData from "./data";

/* ---------- TYPES ---------- */
interface Category {
    name: string;
    description: string;
}

interface Customization {
    name: string;
    price: number;
    type: string;
}

interface MenuItem {
    name: string;
    description: string;
    image_url: string;
    ratings: number;
    calories: number;
    protein: number;
    price: number;
    category_name: string;  // used to link to category
    customizations: string[];
}

interface DummyData {
    categories: Category[];
    customizations: Customization[];
    menu: MenuItem[];
}

const data: DummyData = dummyData;

/* ---------- UTILITY FUNCTION ---------- */
function sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/* ---------- SEED FUNCTION ---------- */
export default async function seed() {
    try {
        console.log("🌱 Starting seeding...");

        // ----- Seed Categories -----
        const categoryMap: Record<string, { id: string, menuIds: string[] }> = {};
        for (const cat of data.categories) {
            const doc = await databases.createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.categoriesCollectionId,
                ID.unique(),
                cat
            );
            categoryMap[cat.name] = { id: doc.$id, menuIds: [] }; // store menu IDs for back-linking
            await sleep(150); // Prevent rate limit
        }

        // ----- Seed Customizations -----
        const customizationMap: Record<string, string> = {};
        for (const cus of data.customizations) {
            const doc = await databases.createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.customizationsCollectionId,
                ID.unique(),
                cus
            );
            customizationMap[cus.name] = doc.$id;
            await sleep(150); // Prevent rate limit
        }

        // ----- Seed Menu Items -----
        for (const item of data.menu) {
            const categoryData = categoryMap[item.category_name];
            if (!categoryData) {
                throw new Error(`Category not found: ${item.category_name}`);
            }

            // Create menu item with category relationship
            const menuDoc = await databases.createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.menuCollectionId,
                ID.unique(),
                {
                    name: item.name,
                    description: item.description,
                    image_url: item.image_url,
                    ratings: item.ratings,
                    calories: item.calories,
                    protein: item.protein,
                    price: item.price,
                    categories: categoryData.id, // link menu item to category
                }
            );
            await sleep(150);

            // Add menu ID to category's menuIds array
            categoryData.menuIds.push(menuDoc.$id);

            // Link customizations (many-to-one)
            for (const cusName of item.customizations) {
                const cusId = customizationMap[cusName];
                if (!cusId) continue;

                await databases.createDocument(
                    appwriteConfig.databaseId,
                    appwriteConfig.menuCustomizationsCollectionId,
                    ID.unique(),
                    {
                        menu: menuDoc.$id,
                        customizations: cusId, // ensure this matches your menuCustomizations relationship
                    }
                );
                await sleep(150);
            }
        }

        // ----- Update categories with menu IDs -----
        for (const catName in categoryMap) {
            const catData = categoryMap[catName];
            if (catData.menuIds.length === 0) continue;

            await databases.updateDocument(
                appwriteConfig.databaseId,
                appwriteConfig.categoriesCollectionId,
                catData.id,
                {
                    menu: catData.menuIds, // update the many-to-one relationship
                }
            );
            await sleep(150);
        }

        console.log("✅ Seeding completed successfully!");
    } catch (error) {
        console.error("❌ Failed to seed database:", error);
    }
}
