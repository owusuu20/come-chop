import {
    Account,
    Databases,
    Avatars,
    Client,
    ID,
    Query,
    Storage,
} from "react-native-appwrite";

import type { GetMenuParams, User, Category, MenuItem } from "@/type";

/* ---------------- CONFIG ---------------- */
export const appwriteConfig = {
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
    platform: "com.ogcreation.comechop",

    databaseId: "6960538400071290a6d7",
    bucketId: "6966f0b400354ab46989",

    userCollectionId: "6960541f000cf02767f3",
    categoriesCollectionId: "6966eace001f8fff36ea",
    menuCollectionId: "69683cd80024bee82940",
    customizationsCollectionId: "6966edbf001f9645a935",
    menuCustomizationsCollectionId: "6966ef64002a8ae194ac",
};

/* ---------------- CLIENT ---------------- */
export const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setPlatform(appwriteConfig.platform);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const avatars = new Avatars(client);

/* ---------------- AUTH ---------------- */
export type CreateUserParams = {
    email: string;
    password: string;
    name: string;
};

export type SignInParams = {
    email: string;
    password: string;
};

export const createUser = async ({
                                     email,
                                     password,
                                     name,
                                 }: CreateUserParams) => {
    const newAccount = await account.create(ID.unique(), email, password, name);

    await signIn({ email, password });

    const avatarUrl = avatars.getInitialsURL(name).toString();

    return databases.createDocument<User>(
        appwriteConfig.databaseId,
        appwriteConfig.userCollectionId,
        ID.unique(),
        {
            accountId: newAccount.$id,
            name,
            email,
            avatar: avatarUrl,
        } as any
    );
};

export const signIn = async ({ email, password }: SignInParams) => {
    return account.createEmailPasswordSession(email, password);
};

export const getCurrentUser = async (): Promise<User | null> => {
    try {
        const currentAccount = await account.get();

        const users = await databases.listDocuments<User>(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            [Query.equal("accountId", currentAccount.$id)]
        );

        return users.documents[0] ?? null;
    } catch {
        return null;
    }
};

/* ---------------- GET MENU ---------------- */
export const getMenu = async ({
                                  category,
                                  query,
                              }: GetMenuParams): Promise<MenuItem[]> => {
    try {
        const queries: string[] = [];

        if (category) queries.push(Query.equal("categories", category));
        if (query) queries.push(Query.search("name", query));

        const menus = await databases.listDocuments<MenuItem>(
            appwriteConfig.databaseId,
            appwriteConfig.menuCollectionId,
            queries
        );

        return menus.documents;
    } catch (e) {
        throw new Error((e as Error).message);
    }
};

/* ---------------- GET CATEGORIES ---------------- */
export const getCategories = async (): Promise<Category[]> => {
    try {
        const categories = await databases.listDocuments<Category>(
            appwriteConfig.databaseId,
            appwriteConfig.categoriesCollectionId
        );

        return categories.documents;
    } catch (e) {
        throw new Error((e as Error).message);
    }
};
