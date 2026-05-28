"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { usePlayer } from "../context/PlayerContext.jsx";
import { Play, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { SkeletonCard, SkeletonGreetingCard } from "../components/Skeletons";

const HomePage = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playTrack, toggleLike, isItemLiked } = usePlayer();
  const router = useRouter();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const resp = await axios.get("/api/saavn?__call=webapi.getLaunchData");
        setSections(resp.data.sections || []);
      } catch (e) {
        console.error("Home fetch failed", e);
      } finally {
        setLoading(false);
      }
    };
    fetchHome();
  }, []);

  const getLink = (item) => {
    const token = item.perma_url?.split("/").pop();
    const identifier = token || item.id;
    if (!identifier) return "#";

    if (item.type === "playlist") return `/playlist/${identifier}`;
    if (item.type === "artist") return `/artist/${identifier}`;
    return `/album/${identifier}`;
  };

  const handleCardClick = (e, item, list) => {
    if (item.type === "song") {
      e.preventDefault();
      playTrack(item, list);
    }
  };

  const GreetingGrid = ({ items }) => (
    <div className="greeting-grid">
      {items.slice(0, 6).map((item, i) => (
        <div
          key={i}
          className="greeting-card"
          onClick={() =>
            item.type === "song"
              ? playTrack(item, items)
              : router.push(getLink(item))
          }
        >
          <img src={item.image} alt="" />
          <div className="title">{item.title}</div>
          <div className="play-btn">
            <Play fill="#000" color="#000" size={24} />
          </div>
        </div>
      ))}
    </div>
  );

  const Shelf = ({ section }) => (
    <section style={{ marginBottom: "40px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: "16px",
        }}
      >
        <h2
          style={{
            fontSize: "24px",
            fontWeight: "bold",
            color: "#fff",
            letterSpacing: "-0.5px",
          }}
        >
          {section.title}
        </h2>
        <span
          style={{
            color: "#b3b3b3",
            fontWeight: "bold",
            fontSize: "14px",
            cursor: "pointer",
            marginRight: "16px",
          }}
        >
          Show all
        </span>
      </div>

      <div className="shelf-container no-scrollbar">
        {section.items?.map((item, i) => {
          const liked = isItemLiked(item.id);
          const isRound = item.type === "artist";
          return (
            <div key={`${section.id}-${item.id}-${i}`} className="shelf-item">
              {item.type === "song" ? (
                <div
                  className="song-card"
                  onClick={(e) => handleCardClick(e, item, section.items)}
                >
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      paddingBottom: "100%",
                      marginBottom: "16px",
                      borderRadius: isRound ? "50%" : "4px",
                      overflow: "hidden",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <div className="play-btn-overlay">
                      <Play fill="#000" color="#000" size={24} />
                    </div>
                    <div
                      className="like-btn-overlay"
                      style={{ opacity: liked ? 1 : undefined }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleLike(item);
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Heart
                          size={20}
                          color={liked ? "#1DB954" : "#fff"}
                          fill={liked ? "#1DB954" : "none"}
                        />
                      </button>
                    </div>
                  </div>
                  <div
                    style={{
                      fontWeight: "bold",
                      color: "#fff",
                      marginBottom: "4px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    style={{
                      color: "#b3b3b3",
                      fontSize: "14px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      fontWeight: "500",
                    }}
                  >
                    {item.type === "artist"
                      ? "Artist"
                      : item.subtitle || item.artist}
                  </div>
                </div>
              ) : (
                <Link
                  href={getLink(item)}
                  style={{ display: "block", textDecoration: "none" }}
                >
                  <div className="song-card">
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        paddingBottom: "100%",
                        marginBottom: "16px",
                        borderRadius: isRound ? "50%" : "4px",
                        overflow: "hidden",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <div
                        className="like-btn-overlay"
                        style={{ opacity: liked ? 1 : undefined }}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleLike(item);
                          }}
                          style={{
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Heart
                            size={20}
                            color={liked ? "#1DB954" : "#fff"}
                            fill={liked ? "#1DB954" : "none"}
                          />
                        </button>
                      </div>
                    </div>
                    <div
                      style={{
                        fontWeight: "bold",
                        color: "#fff",
                        marginBottom: "4px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        color: "#b3b3b3",
                        fontSize: "14px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        fontWeight: "500",
                      }}
                    >
                      {item.type === "artist"
                        ? "Artist"
                        : item.subtitle || item.artist}
                    </div>
                  </div>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );

  if (loading)
    return (
      <div style={{ padding: "24px" }}>
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            marginBottom: "24px",
            color: "#fff",
          }}
        >
          {getGreeting()}
        </h1>
        <div className="greeting-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonGreetingCard key={i} />
          ))}
        </div>
        {[1, 2].map((i) => (
          <section key={i} style={{ marginBottom: "40px" }}>
            <div
              className="skeleton skeleton-title"
              style={{ width: "200px", marginBottom: "16px" }}
            />
            <div className="shelf-container no-scrollbar">
              {[1, 2, 3, 4, 5, 6].map((j) => (
                <div key={j} className="shelf-item">
                  <SkeletonCard />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    );

  return (
    <div style={{ padding: "24px" }}>
      <h1
        style={{
          fontSize: "32px",
          fontWeight: "bold",
          marginBottom: "24px",
          color: "#fff",
        }}
      >
        {getGreeting()}
      </h1>
      {sections.length > 0 && <GreetingGrid items={sections[0].items} />}
      {sections.slice(1).map((section) => (
        <Shelf key={section.id} section={section} />
      ))}
    </div>
  );
};

export default HomePage;
