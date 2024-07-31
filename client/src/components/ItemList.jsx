import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import ItemCard from './ItemCard';
import ReportModal from './ReportModal'; // Import ReportModal
import useUserStore from '../components/userStore'; // Import the user store

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [priceOrder, setPriceOrder] = useState('');
  const [priceRange, setPriceRange] = useState(['', '']);
  const [locationFilter, setLocationFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [reportListingId, setReportListingId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user); // Get logged-in user

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const search = query.get('search');
    if (search) {
      setSearchTerm(search);
    }
  }, [location.search]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:3001/items/all');
  
      if (response.data && Array.isArray(response.data)) {
        const itemsWithBase64Images = response.data
          .filter(item => !user || item.userID !== user.userID) // Exclude the current user's items if user is defined
          .map(item => {
            if (item.image) {
              const base64String = btoa(
                new Uint8Array(item.image.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
              );
              return { ...item, image: base64String };
            }
            return item;
          });
  
        setItems(itemsWithBase64Images);
      } else {
        console.error('Response data is not an array:', response.data);
        throw new Error('Invalid response format');
      }
    } catch (error) {
      console.error('Error fetching items:', error);
      setErrorMessage('Error fetching items!');
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePriceRangeChange = (index, value) => {
    const newRange = [...priceRange];
    newRange[index] = Math.max(0, Math.min(999999999999, Number(value) || ''));
    setPriceRange(newRange);
  };

  const filteredItems = items
    .filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase().trim()))
    .filter(item => !locationFilter || item.community === locationFilter)
    .filter(item => !conditionFilter || item.condition === conditionFilter)
    .filter(item => !categoryFilter || item.category === categoryFilter)
    .filter(item => {
      const minPrice = priceRange[0] === '' ? 0 : priceRange[0];
      const maxPrice = priceRange[1] === '' ? 999999999999 : priceRange[1];
      return item.price >= minPrice && item.price <= maxPrice;
    })
    .sort((a, b) => {
      if (priceOrder === 'lowToHigh') {
        return a.price - b.price;
      } else if (priceOrder === 'highToLow') {
        return b.price - a.price;
      } else {
        return 0;
      }
    });

  const closeErrorModal = () => {
    setShowErrorModal(false);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Item Gallery</h1>
      <input
        type="text"
        placeholder="Search by name"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="border rounded p-2 w-full mb-4"
      />

      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Price</label>
          <select
            value={priceOrder}
            onChange={(e) => setPriceOrder(e.target.value)}
            className="border rounded p-2 w-full mb-2"
          >
            <option value="">Select Order</option>
            <option value="lowToHigh">Low to High</option>
            <option value="highToLow">High to Low</option>
          </select>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Price Range</label>
          <div className="flex space-x-2">
            <div className="relative w-full">
              <span className="absolute left-2 top-2 text-gray-500">$</span>
              <input
                type="number"
                min="0"
                max="999999999999"
                placeholder="min"
                value={priceRange[0]}
                onChange={(e) => handlePriceRangeChange(0, e.target.value)}
                className="border rounded pl-6 p-2 w-full"
              />
            </div>
            <span className="self-center">-</span>
            <div className="relative w-full">
              <span className="absolute left-2 top-2 text-gray-500">$</span>
              <input
                type="number"
                min="0"
                max="999999999999"
                placeholder="max"
                value={priceRange[1]}
                onChange={(e) => handlePriceRangeChange(1, e.target.value)}
                className="border rounded pl-6 p-2 w-full"
              />
            </div>
          </div>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Location</label>
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Location</option>
            <option value="Admiralty">Admiralty</option>
            <option value="Airport Road">Airport Road</option>
            <option value="Alexandra Hill">Alexandra Hill</option>
            <option value="Alexandra North">Alexandra North</option>
            <option value="Aljunied">Aljunied</option>
            <option value="Anak Bukit">Anak Bukit</option>
            <option value="Anchorvale">Anchorvale</option>
            <option value="Ang Mo Kio Town Centre">Ang Mo Kio Town Centre</option>
            <option value="Anson (CBD)">Anson (CBD)</option>
            <option value="Bahar">Bahar</option>
            <option value="Balestier">Balestier</option>
            <option value="Bangkit">Bangkit</option>
            <option value="Bayfront (CBD)">Bayfront (CBD)</option>
            <option value="Bayshore">Bayshore</option>
            <option value="Bedok North">Bedok North</option>
            <option value="Bedok Reservoir">Bedok Reservoir</option>
            <option value="Bedok South">Bedok South</option>
            <option value="Bencoolen">Bencoolen</option>
            <option value="Bendemeer">Bendemeer</option>
            <option value="Benoi Sector">Benoi Sector</option>
            <option value="Bidadari">Bidadari</option>
            <option value="Binjai Bukit Timah">Binjai Bukit Timah</option>
            <option value="Bishan East">Bishan East</option>
            <option value="Boat Quay">Boat Quay</option>
            <option value="Boon Keng">Boon Keng</option>
            <option value="Boon Lay Place">Boon Lay Place</option>
            <option value="Boonlay - Shipyard">Boonlay - Shipyard</option>
            <option value="Boon Teck">Boon Teck</option>
            <option value="Botanic Gardens">Botanic Gardens</option>
            <option value="Braddell">Braddell</option>
            <option value="Bras Basah">Bras Basah</option>
            <option value="Brickland - Tengah">Brickland - Tengah</option>
            <option value="Bugis">Bugis</option>
            <option value="Bukit Batok Central">Bukit Batok Central</option>
            <option value="Bukit Batok East">Bukit Batok East</option>
            <option value="Bukit Batok South">Bukit Batok South</option>
            <option value="Bukit Batok West">Bukit Batok West</option>
            <option value="Bukit Gombak">Bukit Gombak</option>
            <option value="Bukit Ho Swee">Bukit Ho Swee</option>
            <option value="Bukit Merah">Bukit Merah</option>
            <option value="Bukit Panjang">Bukit Panjang</option>
            <option value="Cairnhill">Cairnhill</option>
            <option value="Cecil Street (CBD)">Cecil Street (CBD)</option>
            <option value="Central Water Catchment">Central Water Catchment</option>
            <option value="Changi Airport">Changi Airport</option>
            <option value="Changi Bay">Changi Bay</option>
            <option value="Changi Point">Changi Point</option>
            <option value="Changi West">Changi West</option>
            <option value="Chatsworth">Chatsworth</option>
            <option value="Cheng San">Cheng San</option>
            <option value="Chinatown">Chinatown</option>
            <option value="Choa Chu Kang Central">Choa Chu Kang Central</option>
            <option value="Choa Chu Kang North">Choa Chu Kang North</option>
            <option value="Chong Boon">Chong Boon</option>
            <option value="City Hall">City Hall</option>
            <option value="Clarke Quay">Clarke Quay</option>
            <option value="Cleantech">Cleantech</option>
            <option value="Clementi Central">Clementi Central</option>
            <option value="Clementi North">Clementi North</option>
            <option value="Clementi West">Clementi West</option>
            <option value="Clementi Woods">Clementi Woods</option>
            <option value="Clifford Pier">Clifford Pier</option>
            <option value="Commonwealth">Commonwealth</option>
            <option value="Compassvale">Compassvale</option>
            <option value="Coronation Road">Coronation Road</option>
            <option value="Crawford">Crawford</option>
            <option value="Dairy Farm">Dairy Farm</option>
            <option value="Defu Industrial Park">Defu Industrial Park</option>
            <option value="Dempsey Hill">Dempsey Hill</option>
            <option value="Depot Road">Depot Road</option>
            <option value="Dhoby Ghaut">Dhoby Ghaut</option>
            <option value="Dover">Dover</option>
            <option value="Dunearn">Dunearn</option>
            <option value="East Coast">East Coast</option>
            <option value="Everton Park">Everton Park</option>
            <option value="Faber - Clementi">Faber - Clementi</option>
            <option value="Fajar">Fajar</option>
            <option value="Farrer Court">Farrer Court</option>
            <option value="Farrer Park">Farrer Park</option>
            <option value="Fernvale">Fernvale</option>
            <option value="Flora Drive">Flora Drive</option>
            <option value="Forest - Hill Tengah">Forest - Hill Tengah</option>
            <option value="Fort Canning">Fort Canning</option>
            <option value="Gali Batu">Gali Batu</option>
            <option value="Garden - Tengah">Garden - Tengah</option>
            <option value="Geylang Bahru">Geylang Bahru</option>
            <option value="Geylang East">Geylang East</option>
            <option value="Ghim Moh">Ghim Moh</option>
            <option value="Goodwood Park">Goodwood Park</option>
            <option value="Greenwood Park">Greenwood Park</option>
            <option value="Gul Basin">Gul Basin</option>
            <option value="Gul Circle">Gul Circle</option>
            <option value="Habourfront">Habourfront</option>
            <option value="Henderson Hill">Henderson Hill</option>
            <option value="Hillcrest">Hillcrest</option>
            <option value="Hillview">Hillview</option>
            <option value="Holland Road">Holland Road</option>
            <option value="Holland Village">Holland Village</option>
            <option value="Hong Kah">Hong Kah</option>
            <option value="Hong Kah North">Hong Kah North</option>
            <option value="Hougang Central">Hougang Central</option>
            <option value="Hougang East">Hougang East</option>
            <option value="Hougang West">Hougang West</option>
            <option value="Institution Hill">Institution Hill</option>
            <option value="International Business Park">International Business Park</option>
            <option value="Istana">Istana</option>
            <option value="Joo Koon">Joo Koon</option>
            <option value="Joo Seng">Joo Seng</option>
            <option value="Jurong Gateway">Jurong Gateway</option>
            <option value="Jurong Island And Bukom">Jurong Island And Bukom</option>
            <option value="Jurong Port">Jurong Port</option>
            <option value="Jurong West Central">Jurong West Central</option>
            <option value="Kaki Bukit">Kaki Bukit</option>
            <option value="Kallang Bahru">Kallang Bahru</option>
            <option value="Kallang Way">Kallang Way</option>
            <option value="Kampong Bugis">Kampong Bugis</option>
            <option value="Kampong Glam">Kampong Glam</option>
            <option value="Kampong Java">Kampong Java</option>
            <option value="Kampong Ubi">Kampong Ubi</option>
            <option value="Kangkar">Kangkar</option>
            <option value="Katong">Katong</option>
            <option value="Keat Hong">Keat Hong</option>
            <option value="Kebun Bahru">Kebun Bahru</option>
            <option value="Kembangan">Kembangan</option>
            <option value="Kent Ridge">Kent Ridge</option>
            <option value="Keppel Terminal">Keppel Terminal</option>
            <option value="Khatib">Khatib</option>
            <option value="Kian Teck">Kian Teck</option>
            <option value="Kim Keat">Kim Keat</option>
            <option value="Kovan">Kovan</option>
            <option value="Kranji">Kranji</option>
            <option value="Lakeside">Lakeside</option>
            <option value="Lavender">Lavender</option>
            <option value="Leedon Park">Leedon Park</option>
            <option value="Leonie Hill">Leonie Hill</option>
            <option value="Lim Chu Kang">Lim Chu Kang</option>
            <option value="Little India">Little India</option>
            <option value="Liu Fang">Liu Fang</option>
            <option value="Lorong Ah Soo">Lorong Ah Soo</option>
            <option value="Lorong Chuan">Lorong Chuan</option>
            <option value="Lorong Halus">Lorong Halus</option>
            <option value="Lorong Halus North">Lorong Halus North</option>
            <option value="Lower Seletar">Lower Seletar</option>
            <option value="Loyang East">Loyang East</option>
            <option value="Loyang West">Loyang West</option>
            <option value="Mackenzie">Mackenzie</option>
            <option value="Macpherson">Macpherson</option>
            <option value="Malcolm">Malcolm</option>
            <option value="Mandai East">Mandai East</option>
            <option value="Mandai Estate">Mandai Estate</option>
            <option value="Mandai West">Mandai West</option>
            <option value="Margaret Drive">Margaret Drive</option>
            <option value="Marina Bay (CBD)">Marina Bay (CBD)</option>
            <option value="Marina Centre">Marina Centre</option>
            <option value="Marina East">Marina East</option>
            <option value="Marina South">Marina South</option>
            <option value="Marine Parade">Marine Parade</option>
            <option value="Marymount">Marymount</option>
            <option value="Matilda (Punggol)">Matilda (Punggol)</option>
            <option value="Maxwell (CBD)">Maxwell (CBD)</option>
            <option value="Mei Chin Road">Mei Chin Road</option>
            <option value="Monk's Hill">Monk's Hill</option>
            <option value="Moulmein">Moulmein</option>
            <option value="Mountbatten">Mountbatten</option>
            <option value="Mount Emily">Mount Emily</option>
            <option value="Mount Pleasant">Mount Pleasant</option>
            <option value="Murai">Murai</option>
            <option value="Nassim Hill">Nassim Hill</option>
            <option value="National University Of S'pore">National University Of S'pore</option>
            <option value="Nee Soon">Nee Soon</option>
            <option value="Newton Circus">Newton Circus</option>
            <option value="Nicoll Highway">Nicoll Highway</option>
            <option value="North Coast">North Coast</option>
            <option value="North-Eastern Islands">North-Eastern Islands</option>
            <option value="Northland">Northland</option>
            <option value="Northshore">Northshore</option>
            <option value="one-north">one-north</option>
            <option value="One Tree Hill">One Tree Hill</option>
            <option value="Orange Grove">Orange Grove</option>
            <option value="Orchard Boulevard">Orchard Boulevard</option>
            <option value="Oxley">Oxley</option>
            <option value="Pandan - Clementi">Pandan - Clementi</option>
            <option value="Pang Sua">Pang Sua</option>
            <option value="Park - Tengah">Park - Tengah</option>
            <option value="Pasir Panjang">Pasir Panjang</option>
            <option value="Pasir Ris Central">Pasir Ris Central</option>
            <option value="Pasir Ris Drive">Pasir Ris Drive</option>
            <option value="Pasir Ris Park">Pasir Ris Park</option>
            <option value="Pasir Ris Wafer Fab Park">Pasir Ris Wafer Fab Park</option>
            <option value="Pasir Ris West">Pasir Ris West</option>
            <option value="Paterson">Paterson</option>
            <option value="Paya Lebar East">Paya Lebar East</option>
            <option value="Paya Lebar North">Paya Lebar North</option>
            <option value="Paya Lebar West">Paya Lebar West</option>
            <option value="Pearl's Hill">Pearl's Hill</option>
            <option value="Pei Chun">Pei Chun</option>
            <option value="Penjuru">Penjuru</option>
            <option value="People's Park">People's Park</option>
            <option value="Pioneer Sector">Pioneer Sector</option>
            <option value="Plab">Plab</option>
            <option value="Plantation - Tengah">Plantation - Tengah</option>
            <option value="Port (Queenstown)">Port (Queenstown)</option>
            <option value="Potong Pasir">Potong Pasir</option>
            <option value="Pukit Panjang Nature reserve">Pukit Panjang Nature reserve</option>
            <option value="Pulau Punggol Timor">Pulau Punggol Timor</option>
            <option value="Punggol Field">Punggol Field</option>
            <option value="Punggol Town Centre">Punggol Town Centre</option>
            <option value="Queensway">Queensway</option>
            <option value="Raffles Place (CBD)">Raffles Place (CBD)</option>
            <option value="Redhill">Redhill</option>
            <option value="Reservoir View">Reservoir View</option>
            <option value="Rivervale">Rivervale</option>
            <option value="Robertson Quay">Robertson Quay</option>
            <option value="Rochor Canal road">Rochor Canal road</option>
            <option value="Samulun">Samulun</option>
            <option value="Selegie">Selegie</option>
            <option value="Seletar">Seletar</option>
            <option value="Seletar Aerospace Park">Seletar Aerospace Park</option>
            <option value="Seletar Hills">Seletar Hills</option>
            <option value="Sembawang Central">Sembawang Central</option>
            <option value="Sembawang East">Sembawang East</option>
            <option value="Sembawang Hills">Sembawang Hills</option>
            <option value="Sembawang North">Sembawang North</option>
            <option value="Sembawang Park">Sembawang Park</option>
            <option value="Sembawang Springs">Sembawang Springs</option>
            <option value="Sengkang Town Centre">Sengkang Town Centre</option>
            <option value="Sengkang West">Sengkang West</option>
            <option value="Senja">Senja</option>
            <option value="Senoko North">Senoko North</option>
            <option value="Senoko South">Senoko South</option>
            <option value="Senoko West">Senoko West</option>
            <option value="Sentosa">Sentosa</option>
            <option value="Serangoon Central">Serangoon Central</option>
            <option value="Serangoon Gardens">Serangoon Gardens</option>
            <option value="Serangoon North">Serangoon North</option>
            <option value="Serangoon North Ind Estate">Serangoon North Ind Estate</option>
            <option value="Siglap">Siglap</option>
            <option value="Simei">Simei</option>
            <option value="Simpang North">Simpang North</option>
            <option value="Simpang South">Simpang South</option>
            <option value="Singapore Polytechnic">Singapore Polytechnic</option>
            <option value="Somerset">Somerset</option>
            <option value="Springleaf">Springleaf</option>
            <option value="Straits View">Straits View</option>
            <option value="Sungei Road">Sungei Road</option>
            <option value="Sunset Way">Sunset Way</option>
            <option value="Tagore">Tagore</option>
            <option value="Tai Seng">Tai Seng</option>
            <option value="Taman Jurong">Taman Jurong</option>
            <option value="Tampines East">Tampines East</option>
            <option value="Tampines North">Tampines North</option>
            <option value="Tampines West">Tampines West</option>
            <option value="Tanglin">Tanglin</option>
            <option value="Tanglin Halt">Tanglin Halt</option>
            <option value="Tanjong Pagar (CBD)">Tanjong Pagar (CBD)</option>
            <option value="Tanjong Rhu">Tanjong Rhu</option>
            <option value="Teban Gardens">Teban Gardens</option>
            <option value="Teck Whye">Teck Whye</option>
            <option value="Telok Blangah Drive">Telok Blangah Drive</option>
            <option value="Telok Blangah Rise">Telok Blangah Rise</option>
            <option value="Telok Blangah Way">Telok Blangah Way</option>
            <option value="The Wharves">The Wharves</option>
            <option value="Tiong Bahru">Tiong Bahru</option>
            <option value="Toa Payoh Central">Toa Payoh Central</option>
            <option value="Toa Payoh West">Toa Payoh West</option>
            <option value="Toh Guan">Toh Guan</option>
            <option value="Toh Tuck">Toh Tuck</option>
            <option value="Tuas Bay">Tuas Bay</option>
            <option value="Tuas North">Tuas North</option>
            <option value="Tuas Promenade">Tuas Promenade</option>
            <option value="Tuas View">Tuas View</option>
            <option value="Tuas View Extension">Tuas View Extension</option>
            <option value="Tukang">Tukang</option>
            <option value="Turf Club">Turf Club</option>
            <option value="Ulu Pandan">Ulu Pandan</option>
            <option value="Upper Paya Lebar">Upper Paya Lebar</option>
            <option value="Upper Thomson">Upper Thomson</option>
            <option value="Victoria">Victoria</option>
            <option value="Waterway East">Waterway East</option>
            <option value="West Coast">West Coast</option>
            <option value="Woodgrove">Woodgrove</option>
            <option value="Woodlands East">Woodlands East</option>
            <option value="Woodlands Regional Centre">Woodlands Regional Centre</option>
            <option value="Woodlands South">Woodlands South</option>
            <option value="Woodlands West">Woodlands West</option>
            <option value="Woodleigh">Woodleigh</option>
            <option value="Xilin">Xilin</option>
            <option value="Yew Tee">Yew Tee</option>
            <option value="Yio Chu Kang">Yio Chu Kang</option>
            <option value="Yio Chu Kang East">Yio Chu Kang East</option>
            <option value="Yio Chu Kang North">Yio Chu Kang North</option>
            <option value="Yio Chu Kang West">Yio Chu Kang West</option>
            <option value="Yishun Central">Yishun Central</option>
            <option value="Yishun East">Yishun East</option>
            <option value="Yishun South">Yishun South</option>
            <option value="Yishun West">Yishun West</option>
            <option value="Yuhua East">Yuhua East</option>
            <option value="Yuhua West">Yuhua West</option>
          </select>
        </div>
        
        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Condition</label>
          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Condition</option>
            <option value="New">New</option>
            <option value="Lightly Used">Lightly Used</option>
            <option value="Used">Used</option>
            <option value="Heavily Used">Heavily Used</option>
          </select>
        </div>

        <div className="flex flex-col w-60">
          <label className="block mb-2">Filter by Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border rounded p-2 w-full"
          >
            <option value="">Select Category</option>
            <option value="Clothing">Clothing</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
            <option value="Books">Books</option>
            <option value="Cooking appliance">Cooking appliance</option>
            <option value="Home appliances">Home appliances</option>
            <option value="Utility Tools">Utility Tools</option>
            <option value="Hobbies and Toys">Hobbies and Toys</option>
            <option value="Sports equipment">Sports equipment</option>
            <option value="Pet Supplies">Pet Supplies</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">Loading...</div>
        </div>
      )}

      {showErrorModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded shadow-lg">
            <h2 className="text-xl font-bold">Error</h2>
            <p>{errorMessage}</p>
            <button onClick={closeErrorModal} className="mt-2 p-2 bg-blue-500 text-white rounded">Close</button>
          </div>
        </div>
      )}

      {reportListingId && (
        <ReportModal
          isOpen={!!reportListingId}
          onClose={() => setReportListingId(null)}
          listingId={reportListingId}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <ItemCard
              key={item.listing_id} // Ensure this is unique
              item={item}
              onReport={() => setReportListingId(item.listing_id)}
              isLoggedIn={!!user}
              showActions={false}
              userId={user ? user.userID : null}
            />
          ))
        ) : (
          <p className="col-span-full">No items found.</p>
        )}
      </div>
    </div>
  );
};

export default ItemList;
