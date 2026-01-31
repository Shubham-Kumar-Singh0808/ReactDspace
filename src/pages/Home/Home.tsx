import { Container } from "@mui/material";
import "./Home.css";
import "bootstrap/dist/css/bootstrap.min.css";
import Carousel from "../../components/Carousel/Carousel";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchCollections } from "../../api/collection";
import { fetchUserGroupsList } from "../../api/accessManagement";
import { showToast } from "../../contexts/ToastProvider";
import bgImage from "../../assets/images/MEDANTA.png";

interface CollectionCard {
  title: string;
  description: string;
  collectionId: string;
}

interface CategoryGroup {
  category: string;
  collections: CollectionCard[];
  isExpanded: boolean;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userGroups, setUserGroups] = useState<string[]>([]);
  const [standaloneCollections, setStandaloneCollections] = useState<CollectionCard[]>([]);
  const [categoryGroups, setCategoryGroups] = useState<CategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    const userId = localStorage.getItem("userId");

    setIsLoggedIn(Boolean(authToken && userId));
    loadCollections(authToken && userId ? userId : null);
  }, []);

const loadCollections = async (userId: string | null) => {
  try {
    let userGroupNames: string[] = [];

    if (!userId) {
      setIsLoggedIn(false);
      setStandaloneCollections([]);
      setCategoryGroups([]);
      return;
    }

    // Fetch user groups
    const { groups } = await fetchUserGroupsList(userId);
    userGroupNames = groups.map((g: { name: string }) => g.name);
    setUserGroups(userGroupNames);
    setIsLoggedIn(true);

    const isAdmin = userGroupNames.includes("Administrator");

    // Fetch collections
    const collectionsData = await fetchCollections();

    const categoryMap: Record<string, CollectionCard[]> = {};
    const standalone: CollectionCard[] = [];

    collectionsData.forEach((col: any) => {
      const name: string = col.name;
      
      const card: CollectionCard = {
        title: name,
        description: col.metadata?.["dc.description"]?.[0]?.value || "",
        collectionId: col.id,
      };

      // ✅ Category logic
      const parts = name.split("_");

      if (parts.length > 1) {
        const category =
          parts[0].charAt(0) + parts[0].slice(1).toLowerCase();

        const subTitle =
          parts.slice(1).join("_").charAt(0) +
          parts.slice(1).join("_").slice(1).toLowerCase();

        if (!categoryMap[category]) {
          categoryMap[category] = [];
        }

        categoryMap[category].push({
          ...card,
          title: subTitle,
        });
      } else {
        standalone.push(card);
      }
    });

    const categories: CategoryGroup[] = Object.entries(categoryMap).map(
      ([category, collections]) => ({
        category,
        collections,
        isExpanded: false,
      })
    );

    setStandaloneCollections(standalone);
    setCategoryGroups(categories);
  } catch (error) {
    console.error("Failed to load collections:", error);
    showToast("Failed to load collections", "error");
  } finally {
    setLoading(false);
  }
};


  const toggleCategory = (categoryIndex: number) => {
    setCategoryGroups(prev => prev.map((cat, idx) => 
      idx === categoryIndex ? { ...cat, isExpanded: !cat.isExpanded } : cat
    ));
  };

  const handleCardClick = (collectionId: string) => {
    navigate(
      `/adminSearch?page=0&size=10&sort=score%2CDESC&scope=${collectionId}`
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" className="home-container">
        <p>Loading...</p>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" className="home-container">
      <Carousel />

      <div className="collection_mains">
        <div className="header-section">
          <h1 className="header-title">Classification</h1>
          <div className="header-underline">
            <span className="arrow-down">&#9660;</span>
          </div>
        </div>

        <div className="row g-4 text-center">
          {standaloneCollections.length === 0 && categoryGroups.length === 0 ? (
            <p className="warning-text">
              {isLoggedIn 
                ? "You don't have access to any collections. Please contact your administrator."
                : "Sign in to access all classifications!"}
            </p>
          ) : (
            <>
              {/* Category Groups */}
              {categoryGroups.map((categoryGroup, categoryIndex) => (
                <div key={categoryGroup.category} className="col-12">
                  {/* Category Header */}
                  <div 
                    className="category-header-dropdown"
                    onClick={() => toggleCategory(categoryIndex)}
                  >
                    <h3 className="category-title">
                      {categoryGroup.category}
                    </h3>
                    <span className="category-arrow" style={{
                      transform: categoryGroup.isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}>
                      ▼
                    </span>
                  </div>

                  {/* Category Collections */}
                  {categoryGroup.isExpanded && (
                    <div className="row g-4 text-center" style={{ marginBottom: '10px' }}>
                      {categoryGroup.collections.map((col, index) => (
                        <div
                          className="col-12 col-sm-6 col-md-3 col-lg-3 col-xl-2"
                          key={col.collectionId || index}
                        >
                          <div
                            className="card collection-card card_a text-center"
                            onClick={() => handleCardClick(col.collectionId)}
                            style={{ 
                              cursor: "pointer",
                              backgroundImage: `url(${bgImage})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                          >
                            <div className="card-content">
                              <div className="card-title">{col.title}</div>
                              <div className="card-description">{col.description}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Standalone Collections */}
              {standaloneCollections.map((col, index) => (
                <div
                  className="col-12 col-sm-6 col-md-3 col-lg-3 col-xl-2"
                  key={col.collectionId || index}
                >
                  <div
                    className="card collection-card card_a text-center"
                    onClick={() => handleCardClick(col.collectionId)}
                    style={{ 
                      cursor: "pointer",
                      backgroundImage: `url(${bgImage})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <div className="card-content">
                      <div className="card-title">{col.title}</div>
                      <div className="card-description">{col.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </Container>
  );
};

export default Home;
