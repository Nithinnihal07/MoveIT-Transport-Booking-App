
import axios from 'axios';

const axiosInstance = axios.create({
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'User-Agent': 'MoveIT/1.0',
  },
});

export default axiosInstance;
