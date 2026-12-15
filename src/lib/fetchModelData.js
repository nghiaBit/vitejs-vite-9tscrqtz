import axios from "axios";

function fetchModel(url) {
  const token = localStorage.getItem("token");
  return axios.get(url, {
    headers: { Authorization: "Bearer " + token },
  });
}

export default fetchModel;
