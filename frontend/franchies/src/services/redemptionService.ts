import axios from "axios";

const API = "http://localhost:8083/api/v1/engagement/redemption";

export const confirmRedeem = async (rewardId: number) => {
  const res = await axios.post(
    `${API}/confirm/${rewardId}`
  );

  return res.data.payload;
};

  export const checkRedemption = async (code: string) => {
  const res = await axios.get(`${API}/confirm/${code}`);
  return res.data;
};