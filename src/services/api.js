
const API_BASE_URL = 'https://c450076ef187.ngrok-free.app/submit'; // Temporary placeholder API

export async function sendMultiReport({ text, location, image, time, latitude, longitude }) {
  try {
    const formData = new FormData();
    formData.append('text', text);
    formData.append('location', JSON.stringify(location));
    formData.append('time', time);
    formData.append('latitude', latitude);
    formData. append('longitude', longitude);
    if (image) {
      formData.append('image', {
        uri: image,
        type: 'image/jpeg', // or detect type dynamically
        name: 'report.jpg',
      });
    }
    // Using /posts endpoint for placeholder
    const response = await fetch(`${API_BASE_URL}`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json',
      },
    });
    let data;
    try {
      data = await response.json();
    } catch (e) {
      throw new Error('The server did not return valid JSON. Please check your API endpoint.');
    }
    if (!response.ok) {
      throw new Error(data.message || `Server error: ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error('sendMultiReport API Error:', error);
    throw error;
  }
}

export async function sendReport(reportData) {
  try {
    // For now, simulate a successful response since the backend isn't ready
    // Remove this and uncomment the fetch code when backend is ready
    return {
      success: true,
      reportId: Date.now().toString(),
      message: 'Report submitted successfully'
    };

    /* Uncomment this when backend is ready
    const response = await fetch(`${API_BASE_URL}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(reportData),
    });

    // First try to get the response as text
    const responseText = await response.text();
    
    // Try to parse it as JSON
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('Response is not JSON:', responseText);
      throw new Error('Server returned invalid JSON response');
    }

    if (!response.ok) {
      throw new Error(data.message || `Server error: ${response.status}`);
    }

    return data;
    */
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

export async function uploadImage(imageUri) {
  try {
    // For now, return the local URI since the backend isn't ready
    // Remove this and uncomment the fetch code when backend is ready
    return imageUri;

    /* Uncomment this when backend is ready
    const formData = new FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'photo.jpg',
    });

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      },
    });

    // First try to get the response as text
    const responseText = await response.text();
    
    // Try to parse it as JSON
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('Response is not JSON:', responseText);
      throw new Error('Server returned invalid JSON response');
    }

    if (!response.ok) {
      throw new Error(data.message || `Server error: ${response.status}`);
    }

    return data.imageUrl; // Assuming the server returns the uploaded image URL
    */
  } catch (error) {
    console.error('Image Upload Error:', error);
    throw error;
  }
}