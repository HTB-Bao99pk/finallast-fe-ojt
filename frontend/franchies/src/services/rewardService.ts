import axios from "axios";

const API_URL = "http://localhost:8083/api/v1/engagement/admin/rewards";

export const getActiveRewards = async () => {
  const response = await axios.get(`${API_URL}/active`);
  return response.data;
};

export const getRewards = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

export const getRewardById = async (id: number) => {
  const res = await axios.get(`${API_URL}/${id}`);
  return res.data;
};

export const createReward = async (data: any) => {

  const formData = new FormData();

  const reward = {
    franchiseId: Number(data.franchiseId),
    name: data.name,
    description: data.description,
    requiredPoints: Number(data.requiredPoints),
    active: data.active
  };

  // gửi JSON reward
  formData.append(
    "reward",
    new Blob([JSON.stringify(reward)], { type: "application/json" })
  );

  // gửi file
  if (data.imageUrl instanceof File) {
    formData.append("imageFile", data.imageUrl);
  }

  const res = await axios.post(API_URL, formData);

  return res.data;
};

export const updateReward = async (id: number, data: any) => {

  const formData = new FormData();

  const reward = {
    franchiseId: Number(data.franchiseId),
    name: data.name,
    description: data.description,
    requiredPoints: Number(data.requiredPoints),
    active: data.active
  };

  formData.append(
    "reward",
    new Blob([JSON.stringify(reward)], { type: "application/json" })
  );

  if (data.imageUrl instanceof File) {
    formData.append("imageFile", data.imageUrl);
  }

  const res = await axios.put(`${API_URL}/${id}`, formData);

  return res.data;
};

export const deleteReward = async (id: number) => {
  const res = await axios.delete(`${API_URL}/${id}`);
  return res.data;
};