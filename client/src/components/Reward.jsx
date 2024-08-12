import React, { useEffect, useState } from "react";
import axios from "axios";
import useUserStore from "../components/userStore";

const Reward = () => {
  const [rewards, setRewards] = useState([]);
  const [userRedemptions, setUserRedemptions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);
  const [activeTab, setActiveTab] = useState("rewards");
  const user = useUserStore((state) => state.user);
  const [points, setPoints] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [userTier, setUserTier] = useState(null);

  useEffect(() => {
    const fetchRewards = async () => {
      try {
        const rewardResponse = await axios.get("http://localhost:3001/reward");
        setRewards(rewardResponse.data);
      } catch (error) {
        console.error("Error fetching rewards:", error.message);
        setError("Failed to load rewards. Please try again later.");
      }
    };

    const fetchUserRedemptions = async (userID) => {
      try {
        const redemptionsResponse = await axios.get(
          `http://localhost:3001/reward/redemptions/${userID}`
        );
        const formattedRedemptions = redemptionsResponse.data.map(
          (redemption) => ({
            redemptionID: redemption.redemptionID,
            rewardID: redemption.rewardID,
            rewardName: redemption.rewardName,
            pointsUsed: redemption.pointsUsed,
            redeemedAt: redemption.redeemedAt,
          })
        );
        setUserRedemptions(formattedRedemptions);
      } catch (error) {
        if (error.response && error.response.status === 404) {
          console.error("No redemptions found for this user.");
          setUserRedemptions([]);
        } else {
          console.error("Error fetching user redemptions:", error.message);
          setError("Failed to load your redemptions. Please try again later.");
        }
      }
    };
    const calculateTier = (pointsEarned) => {
      if (pointsEarned >= 5000) return "diamond";
      if (pointsEarned >= 2500) return "gold";
      if (pointsEarned >= 1000) return "silver";
      return "bronze";
    };

    const fetchUserPointsAndTier = async (userID) => {
      try {
        const userResponse = await axios.get(
          `http://localhost:3001/reward/user/${userID}`
        );
        const userPoints = userResponse.data.points;
        const userPointsEarned = userResponse.data.pointsEarned; // Added this line
        setPoints(userPoints);
        setPointsEarned(userPointsEarned); // Added this line
        setUserTier(calculateTier(userPointsEarned));
      } catch (error) {
        console.error("Error fetching user points and tier:", error.message);
        setError(
          "Failed to load your points and tier. Please try again later."
        );
      }
    };

    if (user && user.userID) {
      fetchRewards();
      fetchUserRedemptions(user.userID);
      fetchUserPointsAndTier(user.userID);
    } else {
      console.error("User ID is not available");
      setError("User ID is not available. Please try again later.");
    }
  }, [user]);

  const handleRedeem = async () => {
    try {
      // Check if the reward has already been redeemed
      const alreadyRedeemed = userRedemptions.some(
        (r) => r.rewardID === selectedReward.rewardID
      );
      if (alreadyRedeemed) {
        setFeedback("You have already redeemed this reward.");
        setTimeout(() => setFeedback(""), 3000);
        return;
      }

      const response = await axios.post(
        `http://localhost:3001/reward/${selectedReward.rewardID}/redeem`,
        {
          userID: user.userID,
        }
      );

      // Update points and redemptions state
      setPoints((prevPoints) => prevPoints - selectedReward.pointsRequired);
      setUserRedemptions((prevRedemptions) => [
        ...prevRedemptions,
        response.data.redemption,
      ]);

      // Update localStorage with the redeemed reward
      const updatedRedemptions = [...userRedemptions, response.data.redemption];
      localStorage.setItem(
        "userRedemptions",
        JSON.stringify(updatedRedemptions)
      );

      const newTier = calculateTier(updatedPoints); // Added this line
      setUserTier(newTier); // Added this line
      setShowModal(false);
      setFeedback("Reward redeemed successfully!");
      setTimeout(() => setFeedback(""), 3000);
    } catch (error) {
      console.error("Error redeeming reward:", error.message);
      setFeedback("Failed to redeem reward. Please try again later.");
      setTimeout(() => setFeedback(""), 3000);
    }
  };

  // Fetch redemptions from localStorage on component mount
  useEffect(() => {
    const savedRedemptions = localStorage.getItem("userRedemptions");
    if (savedRedemptions) {
      setUserRedemptions(JSON.parse(savedRedemptions));
    }
  }, []);

  const tierImages = {
    bronze: "./bronze.gif",
    silver: "./silver.gif",
    gold: "./gold.gif",
    diamond: "./diamond.gif",
  };

  const thresholds = {
    silver: 1000,
    gold: 2500,
    diamond: 5000,
  };

  const capitalizeFirstLetter = (text) => {
    return text.charAt(0).toUpperCase() + text.slice(1);
  };

  const currentTier = userTier ? capitalizeFirstLetter(userTier) : "Bronze";
  const nextTier =
    currentTier === "Bronze"
      ? "Silver"
      : currentTier === "Silver"
      ? "Gold"
      : currentTier === "Gold"
      ? "Diamond"
      : null;
  const pointsToNextTier = nextTier
    ? thresholds[nextTier.toLowerCase()] - pointsEarned
    : 0;
  const progressPercent = nextTier
    ? ((pointsEarned - (thresholds[currentTier.toLowerCase()] || 0)) /
        (thresholds[nextTier.toLowerCase()] -
          (thresholds[currentTier.toLowerCase()] || 0))) *
      100
    : 100;
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Rewards</h1>

      <div className="mb-4">
        <button
          onClick={() => setActiveTab("rewards")}
          className={`px-4 py-2 mr-2 rounded-t-lg ${
            activeTab === "rewards" ? "bg-green-600 text-white" : "bg-gray-200"
          }`}
        >
          Rewards
        </button>
        <button
          onClick={() => setActiveTab("redemptions")}
          className={`px-4 py-2 rounded-t-lg ${
            activeTab === "redemptions"
              ? "bg-green-600 text-white"
              : "bg-gray-200"
          }`}
        >
          Your Redemptions
        </button>
      </div>

      {feedback && (
        <div className="mb-4 p-4 bg-green-100 text-green-800 rounded-md">
          {feedback}
        </div>
      )}

      {error ? (
        <div className="text-red-500 mb-4">{error}</div>
      ) : (
        <>
          {activeTab === "rewards" && (
            <>
              <div className="mb-6">
                <h2 className="text-lg font-semibold">Your Points: {points}</h2>
              </div>

              <div className="mb-8 p-4 border rounded-lg bg-gray-100">
                <h2 className="text-xl font-bold mb-4">Your Tier</h2>
                <div className="flex flex-col items-center">
                  {tierImages[currentTier.toLowerCase()] && (
                    <img
                      src={tierImages[currentTier.toLowerCase()]}
                      alt={currentTier}
                      className="w-24 h-24 object-cover mb-4"
                    />
                  )}
                  <h3 className="text-lg font-semibold mb-2">{currentTier}</h3>
                  {nextTier && (
                    <>
                      <div className="w-full bg-gray-300 rounded-full h-4 mb-2">
                        <div
                          className="bg-green-600 h-4 rounded-full"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-600">
                        {pointsToNextTier} points to {nextTier}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {rewards.length > 0 ? (
                  rewards.map((reward) => {
                    const isRedeemed = userRedemptions.some(
                      (r) => r.rewardID === reward.rewardID
                    );
                    const isDisabled =
                      points < reward.pointsRequired || isRedeemed;
                    return (
                      <div
                        key={reward.rewardID}
                        className="bg-white shadow-lg rounded-lg p-4 relative"
                      >
                        {reward.image && (
                          <img
                            src={reward.image}
                            alt={reward.name}
                            className="w-24 h-32 object-cover rounded-md mb-4 max-w-xs mx-auto"
                          />
                        )}
                        <h2 className="text-lg font-bold mb-2">
                          {reward.name}
                        </h2>
                        <p className="text-gray-700 mb-2">
                          Points Required: {reward.pointsRequired}
                        </p>
                        <button
                          onClick={() => {
                            if (isDisabled) return;
                            setSelectedReward(reward);
                            setShowModal(true);
                          }}
                          disabled={isDisabled}
                          className={`px-4 py-2 mt-4 rounded-lg ${
                            isDisabled
                              ? "bg-gray-300"
                              : "bg-green-600 text-white"
                          }`}
                        >
                          {isRedeemed
                            ? "Redeemed"
                            : isDisabled
                            ? "Not Enough Points"
                            : "Redeem"}
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div>No rewards available</div>
                )}
              </div>
            </>
          )}

          {activeTab === "redemptions" && (
            <div>
              <h2 className="text-lg font-bold mb-4">Your Redemptions</h2>
              {userRedemptions.length > 0 ? (
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 border-b text-left">
                        Redemption ID
                      </th>
                      <th className="px-4 py-2 border-b text-left">
                        Reward Name
                      </th>
                      <th className="px-4 py-2 border-b text-left">
                        Points Used
                      </th>
                      <th className="px-4 py-2 border-b text-left">
                        Redeemed At
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {userRedemptions.map((redemption) => (
                      <tr key={redemption.redemptionID}>
                        <td className="px-4 py-2 border-b">
                          {redemption.redemptionID}
                        </td>
                        <td className="px-4 py-2 border-b">
                          {redemption.rewardName}
                        </td>
                        <td className="px-4 py-2 border-b">
                          {redemption.pointsUsed}
                        </td>
                        <td className="px-4 py-2 border-b">
                          {new Date(redemption.redeemedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div>No redemptions available</div>
              )}
            </div>
          )}

          {showModal && selectedReward && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-lg font-bold mb-4">Confirm Redemption</h2>
                <p className="mb-4">
                  Are you sure you want to redeem {selectedReward.name} for{" "}
                  {selectedReward.pointsRequired} points?
                </p>
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 mr-2 rounded-lg bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRedeem}
                    className="px-4 py-2 rounded-lg bg-green-600 text-white"
                  >
                    Redeem
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reward;
