import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export const getPapers = async (page = 1, limit = 10) => {
  const response = await API.get("/papers", {
    params: {
      page,
      limit,
    },
  });

  return response.data;
};

export const getPaperStatistics = async () => {
  const response = await API.get("/papers/statistics");

  return response.data;
};

export const searchPapers = async (
  search,
  page = 1,
  limit = 10
) => {
  const response = await API.get("/papers/search", {
    params: {
      search,
      page,
      limit,
    },
  });

  return response.data;
};

export const getPaper = async (paperId) => {
  const response = await API.get(`/papers/${paperId}`);

  return response.data;
};

export const uploadPaper = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await API.post(
    "/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const updatePaper = async (paperId, title) => {
  const response = await API.put(
    `/papers/${paperId}`,
    {
      title,
    }
  );

  return response.data;
};

export const deletePaper = async (paperId) => {
  const response = await API.delete(
    `/papers/${paperId}`
  );

  return response.data;
};

export const getPaperFileUrl = (paperId) => {
  return `http://127.0.0.1:8000/papers/${paperId}/file`;
};
export const askQuestion = async (paperId, question) => {
  const response = await API.post("/chat", {
    paper_id: paperId,
    question,
  });

  return response.data;
};
export const summarizePaper = async (paperId) => {
  const response = await API.post(`/agents/summary/${paperId}`);
  return response.data;
};

export const comparePapers = async (paperId1, paperId2) => {
  const response = await API.post("/agents/compare", null, {
    params: {
      paper_id_1: paperId1,
      paper_id_2: paperId2,
    },
  });

  return response.data;
};