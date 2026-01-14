import { Account, Databases, Avatars, Client, ID, Query, Models } from "react-native-appwrite";

export const appwriteConfig = {
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
    platform: "com.ogcreation.comechop",
    databaseId: "6960538400071290a6d7",
    userCollectionId: "6960541f000cf02767f3",
};

export const client = new Client()
    .setEndpoint(appwriteConfig.endpoint)
    .setProject(appwriteConfig.projectId)
    .setPlatform(appwriteConfig.platform);

export const account = new Account(client);
export const databases = new Databases(client);
export const avatars = new Avatars(client);

// ✅ User type extends Models.Document and stores avatar as string
export type User = Models.Document & {
    accountId: string;
    name: string;
    email: string;
    avatar: string;
};

export type CreateUserParams = {
    email: string;
    password: string;
    name: string;
};

export type SignInParams = {
    email: string;
    password: string;
};

export const createUser = async ({ email, password, name }: CreateUserParams) => {
    try {
        const newAccount = await account.create(ID.unique(), email, password, name);
        if (!newAccount) throw new Error("Failed to create account");

        await signIn({ email, password });

        // Convert URL to string
        const avatarUrl = avatars.getInitialsURL(name).toString();

        const userDocument = await databases.createDocument<User>(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            ID.unique(),
            {
                accountId: newAccount.$id,
                name,
                email,
                avatar: avatarUrl,
            }
        );

        return userDocument;
    } catch (e: any) {
        throw new Error(e?.message || "Error creating user");
    }
};

export const signIn = async ({ email, password }: SignInParams) => {
    try {
        const session = await account.createEmailPasswordSession(email, password);
        return session;
    } catch (e: any) {
        throw new Error(e?.message || "Error signing in");
    }
};

export const getUser = async () => {
    try {
        return await account.get();
    } catch (e: any) {
        throw new Error(e?.message || "Error fetching user");
    }
};

export const getCurrentUser = async (): Promise<User | null> => {
    try {
        const currentAccount = await account.get();
        if (!currentAccount) throw new Error("No current account found");

        const currentUser = await databases.listDocuments<User>(
            appwriteConfig.databaseId,
            appwriteConfig.userCollectionId,
            [Query.equal("accountId", currentAccount.$id)]
        );

        if (!currentUser || currentUser.documents.length === 0) {
            return null;
        }

        return currentUser.documents[0];
    } catch (e: any) {
        console.error("getCurrentUser error:", e);
        return null;
    }
};
