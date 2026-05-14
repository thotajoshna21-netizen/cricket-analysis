-- IPL Auction Database Schema
CREATE DATABASE IF NOT EXISTS ipl_auction;
USE ipl_auction;

DROP TABLE IF EXISTS players;

CREATE TABLE players (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role ENUM('Wicketkeeper', 'Batsman', 'Bowler', 'All-rounder') NOT NULL,
  base_price DECIMAL(5,2) NOT NULL COMMENT 'In Crores',
  demand_rating DECIMAL(3,1) NOT NULL COMMENT 'Rating from 3.0 to 5.0',
  nationality VARCHAR(50) DEFAULT 'Indian',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_player (name)
);

CREATE INDEX idx_role ON players(role);
CREATE INDEX idx_base_price ON players(base_price);
