
const BASE_URL = import.meta.env.VITE_BASE_URL;

const apiCall = async ({
    endpoint,
    method = "GET",
    body = null,
    token = null,
    headers = {},
}) => {
    try {
        // console.log(endpoint,method)
        
        const isFormData = body instanceof FormData;

        const config = {
            method: method.toUpperCase(),
            headers: {
                ...(body && !isFormData && {
                    "Content-Type": "application/json",
                }),
                ...(token && {
                    "auth-token": `${token}`,
                }),
                ...headers,
            },
        };

        if (body !== null) {
            config.body = isFormData
                ? body
                : JSON.stringify(body);
        }
        // console.log(BASE_URL,endpoint)
        const response = await fetch(
            `${BASE_URL}${endpoint}`,
            config
        );

        // Handle JSON and empty responses
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return {
                success: false,
                status: response.status,
                message: data?.message || "API request failed",
                data,
            };
        }

        return {
            success: true,
            status: response.status,
            data,
        };

    } catch (error) {
        return {
            success: false,
            status: 0,
            message: error.message || "Network error",
            data: null,
        };
    }
};

export default apiCall;
