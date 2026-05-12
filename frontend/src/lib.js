export const apibaseurl = "/api";
export const imgurl = import.meta.env.BASE_URL;

export function callApi(reqMethod, apiUrl, jsonData, formData, responseHandler, jwtToken = "")
{
    const headers = {};
    if (jsonData) headers["Content-Type"] = "application/json";
    if (jwtToken) headers["Token"] = jwtToken;

    const options = {
        method: reqMethod, 
        headers: headers, 
        body: jsonData ? JSON.stringify(jsonData) : formData ? formData : undefined
    };

    fetch(apiUrl, options)
        .then((res) => {
            if(!res.ok)
                throw new Error("Request failed: " + res.status + " " + res.statusText);
            return res.json();
        })
        .then((data) => responseHandler(data))
        .catch((err) => alert("Unable to connect to backend. Please check Spring Boot is running on port 8000.\n\n" + err.message));
}
