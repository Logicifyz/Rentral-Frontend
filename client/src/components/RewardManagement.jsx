import React, { useState, useEffect } from "react";
import axios from "axios";

const RewardManagement = () => {
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    pointsRequired: "",
    image: null,
    rewardID: "",
  });
  const [pointsData, setPointsData] = useState({ userID: "", points: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeTab, setActiveTab] = useState("rewards");
  const [updateType, setUpdateType] = useState("");

  useEffect(() => {
    fetchRewards();
    fetchRedemptions();
  }, []);

  const fetchRewards = async () => {
    try {
        setLoading(true);
        const response = await axios.get("http://localhost:3001/reward");
        const rewardsWithImages = response.data.map((reward) => {
            if (reward.image) {
                return {
                    ...reward,
                    base64Image: reward.image, // Image already comes prefixed with `data:image/jpeg;base64,`
                };
            }
            return reward;
        });
        setRewards(rewardsWithImages);
        setLoading(false);
    } catch (error) {
        console.error("Error fetching rewards:", error);
        setLoading(false);
    }
};

  const fetchRedemptions = async () => {
    try {
      const [redemptionsResponse, rewardsResponse] = await Promise.all([
        axios.get("http://localhost:3001/reward/redemptions"),
        axios.get("http://localhost:3001/reward"), // Fetch rewards to get names
      ]);

      const rewardsMap = rewardsResponse.data.reduce((map, reward) => {
        map[reward.rewardID] = reward.name;
        return map;
      }, {});

      const updatedRedemptions = redemptionsResponse.data.map((redemption) => ({
        ...redemption,
        rewardName: rewardsMap[redemption.rewardID],
      }));

      setRedemptions(updatedRedemptions);
    } catch (error) {
      console.error("Error fetching redemptions:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && !file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Only image files are allowed" });
      return;
    }
    setFormData({ ...formData, image: file });
  };

  const validateFormData = () => {
    if (!formData.name || !formData.description || !formData.pointsRequired) {
      setMessage({
        type: "error",
        text: "All fields except image are required",
      });
      return false;
    }
    if (isNaN(formData.pointsRequired) || formData.pointsRequired <= 0) {
      setMessage({
        type: "error",
        text: "Points Required must be a positive number",
      });
      return false;
    }
    return true;
  };

  const handleCreateUpdateReward = async (e) => {
    e.preventDefault();
    if (!validateFormData()) return;

    const form = new FormData();
    Object.keys(formData).forEach((key) => form.append(key, formData[key]));

    try {
      setLoading(true);
      if (formData.rewardID) {
        await axios.put(
          `http://localhost:3001/reward/${formData.rewardID}`,
          form
        );
        setMessage({ type: "success", text: "Reward updated successfully!" });
      } else {
        await axios.post("http://localhost:3001/reward", form);
        setMessage({ type: "success", text: "Reward created successfully!" });
      }
      fetchRewards();
      setFormData({
        name: "",
        description: "",
        pointsRequired: "",
        image: null,
        rewardID: "",
      });
      setLoading(false);
    } catch (error) {
      console.error("Error creating/updating reward:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request",
      });
      setLoading(false);
    }
  };

  const handleDeleteReward = async (rewardID) => {
    try {
      setLoading(true);
      await axios.delete(`http://localhost:3001/reward/${rewardID}`);
      fetchRewards();
      setMessage({ type: "success", text: "Reward deleted successfully!" });
      setLoading(false);
    } catch (error) {
      console.error("Error deleting reward:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request",
      });
      setLoading(false);
    }
  };

  const handlePointsChange = (e) => {
    const { name, value } = e.target;
    setPointsData({ ...pointsData, [name]: value });
  };

  const validatePointsData = () => {
    if (!pointsData.userID || !pointsData.points) {
      setMessage({ type: "error", text: "User ID and Points are required" });
      return false;
    }
    if (isNaN(pointsData.points) || pointsData.points < 0) {
      setMessage({ type: "error", text: "Points must be a positive number" });
      return false;
    }
    return true;
  };

  const handleUpdatePoints = async (e) => {
    e.preventDefault();
    if (!validatePointsData()) return;

    try {
      setLoading(true);
      const endpoint = "http://localhost:3001/reward/points";
      const payload = {
        userID: pointsData.userID,
        points:
          updateType === "credit"
            ? parseInt(pointsData.points)
            : -parseInt(pointsData.points),
      };
      await axios.post(endpoint, payload);
      setPointsData({ userID: "", points: "" });
      setMessage({
        type: "success",
        text: `User points ${
          updateType === "credit" ? "credited" : "deducted"
        } successfully!`,
      });
      setLoading(false);
    } catch (error) {
      console.error("Error updating points:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request",
      });
      setLoading(false);
    }
  };

  const handleEditReward = (reward) => {
    setFormData({
      name: reward.name,
      description: reward.description,
      pointsRequired: reward.pointsRequired,
      image: null, // No need to load the image again; let the user upload a new one if needed.
      rewardID: reward.rewardID,
    });
    setActiveTab("create-update");
  };

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="p-6 bg-gray-100">
      <h1 className="text-2xl font-bold text-green-700 mb-4">
        Reward Management
      </h1>

      {message.text && (
        <div
          className={`p-4 mb-6 rounded ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mb-6">
        <div className="flex border-b border-gray-300">
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "rewards"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("rewards")}
          >
            All Rewards
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "create-update"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("create-update")}
          >
            Create/Update Reward
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "redemptions"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("redemptions")}
          >
            All Redemptions
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "update-points"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("update-points")}
          >
            Update User Points
          </button>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          {activeTab === "rewards" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                All Rewards
              </h2>
              <table className="min-w-full bg-white">
                <thead>
                  <tr>
                    <th className="py-2 px-4 border-b text-left">Name</th>
                    <th className="py-2 px-4 border-b text-left">Description</th>
                    <th className="py-2 px-4 border-b text-left">
                      Points Required
                    </th>
                    <th className="py-2 px-4 border-b text-left">Image</th>
                    <th className="py-2 px-4 border-b text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rewards.map((reward) => (
                    <tr key={reward.rewardID}>
                      <td className="py-2 px-4 border-b">{reward.name}</td>
                      <td className="py-2 px-4 border-b">
                        {reward.description}
                      </td>
                      <td className="py-2 px-4 border-b">
                        {reward.pointsRequired}
                      </td>
                      <td className="py-2 px-4 border-b">
                        {reward.base64Image && (
                          <img
                            src={reward.base64Image}
                            alt={reward.name}
                            className="h-16"
                          />
                        )}
                      </td>
                      <td className="py-2 px-4 border-b">
                        <button
                          className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                          onClick={() => handleEditReward(reward)}
                        >
                          Edit
                        </button>
                        <button
                          className="bg-red-500 text-white px-2 py-1 rounded"
                          onClick={() => handleDeleteReward(reward.rewardID)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "create-update" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                {formData.rewardID ? "Update Reward" : "Create Reward"}
              </h2>
              <form onSubmit={handleCreateUpdateReward}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded"
                    required
                  ></textarea>
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">
                    Points Required
                  </label>
                  <input
                    type="number"
                    name="pointsRequired"
                    value={formData.pointsRequired}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Image</label>
                  <input
                    type="file"
                    name="image"
                    onChange={handleImageChange}
                    className="w-full px-3 py-2 border rounded"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-green-700 text-white px-4 py-2 rounded"
                >
                  {formData.rewardID ? "Update Reward" : "Create Reward"}
                </button>
              </form>
            </div>
          )}

          {activeTab === "redemptions" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                All Redemptions
              </h2>
              {redemptions.length > 0 ? (
                <table className="min-w-full bg-white">
                  <thead>
                    <tr>
                      <th className="py-2 px-4 border-b text-left">User ID</th>
                      <th className="py-2 px-4 border-b text-left">
                        Reward Name
                      </th>
                      <th className="py-2 px-4 border-b text-left">
                        Points Used
                      </th>
                      <th className="py-2 px-4 border-b text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {redemptions.map((redemption) => (
                      <tr key={redemption.redemptionID}>
                        <td className="py-2 px-4 border-b">
                          {redemption.userID}
                        </td>
                        <td className="py-2 px-4 border-b">
                          {redemption.rewardName}
                        </td>
                        <td className="py-2 px-4 border-b">
                          {redemption.pointsDeducted}
                        </td>
                        <td className="py-2 px-4 border-b">
                          {formatDate(redemption.redeemedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center p-4 text-gray-600">
                  No redemptions available.
                </div>
              )}
            </div>
          )}

          {activeTab === "update-points" && (
            <div>
              <h2 className="text-xl font-semibold text-gray-700 mb-4">
                Update User Points
              </h2>
              <form onSubmit={handleUpdatePoints}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">User ID</label>
                  <input
                    type="text"
                    name="userID"
                    value={pointsData.userID}
                    onChange={handlePointsChange}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Points</label>
                  <input
                    type="number"
                    name="points"
                    value={pointsData.points}
                    onChange={handlePointsChange}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2">Action</label>
                  <div className="flex">
                    <button
                      type="button"
                      className={`px-4 py-2 mr-2 rounded ${
                        updateType === "credit"
                          ? "bg-green-700 text-white"
                          : "bg-gray-300"
                      }`}
                      onClick={() => setUpdateType("credit")}
                    >
                      Credit
                    </button>
                    <button
                      type="button"
                      className={`px-4 py-2 rounded ${
                        updateType === "deduct"
                          ? "bg-red-700 text-white"
                          : "bg-gray-300"
                      }`}
                      onClick={() => setUpdateType("deduct")}
                    >
                      Deduct
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="bg-green-700 text-white px-4 py-2 rounded"
                >
                  {updateType === "credit" ? "Credit Points" : "Deduct Points"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RewardManagement;
