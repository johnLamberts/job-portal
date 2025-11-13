
/**
 * 
 * @returns 
 */
export const generateUUID = (): string => {

    // Generate a UUID v4
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

/**
 * 
 * @returns 
 */

export const getAnonymousId = () => {

    const STORAGE_KEY = 'anonymous_user_id';

    let anonymousId = localStorage.getItem(STORAGE_KEY);

    if (!anonymousId) {
        const uuid = generateUUID();

        anonymousId = `anon_${uuid}`;

        localStorage.setItem(STORAGE_KEY, anonymousId);
    }

    return anonymousId;

}

/**
 * 
 * @param userId 
 * @returns 
 */

export const isAnonymousUserId = (userId?: string) => {
    return userId?.startsWith("anon_") ?? false;
}



