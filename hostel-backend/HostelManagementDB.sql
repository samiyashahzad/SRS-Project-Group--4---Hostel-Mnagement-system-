-- =========================================================
-- HOSTEL MANAGEMENT SYSTEM DATABASE
-- COMPLETE FINAL SCRIPT
-- =========================================================

DROP DATABASE IF EXISTS HostelManagementDB;
CREATE DATABASE HostelManagementDB;
USE HostelManagementDB;

-- =========================================================
-- 1. USER TABLE (SUPERTYPE)
-- =========================================================

CREATE TABLE USER (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    ContactNo VARCHAR(15) NOT NULL,
    Role ENUM('Admin','Warden','Student',
              'Accountant','MessManager') NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 2. INFRASTRUCTURE TABLES
-- =========================================================

CREATE TABLE FLOOR (
    FloorID INT AUTO_INCREMENT PRIMARY KEY,
    FloorNumber INT UNIQUE NOT NULL
);

CREATE TABLE ROOM (
    RoomID INT AUTO_INCREMENT PRIMARY KEY,
    RoomNumber VARCHAR(10) UNIQUE NOT NULL,
    FloorID INT NOT NULL,
    Capacity INT NOT NULL,
    CurrentOccupants INT DEFAULT 0,
    Status ENUM('Available','Full','Maintenance')
           DEFAULT 'Available',

    FOREIGN KEY (FloorID)
    REFERENCES FLOOR(FloorID)
    ON DELETE RESTRICT
);

-- =========================================================
-- 3. ROLE SUBTYPES
-- =========================================================

CREATE TABLE STUDENT (
    StudentID INT PRIMARY KEY,
    RollNo VARCHAR(20) UNIQUE NOT NULL,
    Dept VARCHAR(50) NOT NULL,
    Gender ENUM('Male','Female','Other') NOT NULL,

    FOREIGN KEY (StudentID)
    REFERENCES USER(UserID)
    ON DELETE CASCADE
);

CREATE TABLE WARDEN (
    WardenID INT PRIMARY KEY,
    Shift ENUM('Morning','Evening','Night') NOT NULL,
    AssignedBlock VARCHAR(50) NOT NULL,

    FOREIGN KEY (WardenID)
    REFERENCES USER(UserID)
    ON DELETE CASCADE
);

CREATE TABLE ADMIN (
    AdminID INT PRIMARY KEY,
    AuthLevel ENUM('SuperAdmin','Manager') NOT NULL,

    FOREIGN KEY (AdminID)
    REFERENCES USER(UserID)
    ON DELETE CASCADE
);

CREATE TABLE ACCOUNTANT (
    AccountantID INT PRIMARY KEY,
    EmployeeNo VARCHAR(30) UNIQUE NOT NULL,

    FOREIGN KEY (AccountantID)
    REFERENCES USER(UserID)
    ON DELETE CASCADE
);

CREATE TABLE MESS_MANAGER (
    ManagerID INT PRIMARY KEY,
    Shift ENUM('Morning','Evening','Night') NOT NULL,

    FOREIGN KEY (ManagerID)
    REFERENCES USER(UserID)
    ON DELETE CASCADE
);

-- =========================================================
-- 4. TRANSACTION TABLES
-- =========================================================

CREATE TABLE APPLICATION (
    AppID INT AUTO_INCREMENT PRIMARY KEY,
    StudentID INT NOT NULL,
    WardenID INT NULL,
    RoomID INT NOT NULL,
    AppDate DATE NOT NULL,
    RequestedType ENUM('Single','Double','Quad') NOT NULL,
    Status ENUM('Pending','Approved','Rejected')
           DEFAULT 'Pending',

    FOREIGN KEY (StudentID)
    REFERENCES STUDENT(StudentID)
    ON DELETE CASCADE,

    FOREIGN KEY (WardenID)
    REFERENCES WARDEN(WardenID)
    ON DELETE SET NULL,

    FOREIGN KEY (RoomID)
    REFERENCES ROOM(RoomID)
    ON DELETE CASCADE
);

CREATE TABLE FEE_PAYMENT (
    PaymentID INT AUTO_INCREMENT PRIMARY KEY,
    StudentID INT NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    PaymentDate DATE NOT NULL,
    PaymentType ENUM('Challan','Online','Card') NOT NULL,
    Status ENUM('Paid','Unpaid','Pending')
           DEFAULT 'Pending',

    FOREIGN KEY (StudentID)
    REFERENCES STUDENT(StudentID)
    ON DELETE CASCADE
);

CREATE TABLE MESS (
    MessCardID INT AUTO_INCREMENT PRIMARY KEY,
    StudentID INT NOT NULL,
    MealDate DATE NOT NULL,
    PackageType ENUM('Standard','Premium','VIP') NOT NULL,
    Status ENUM('Active','Suspended')
           DEFAULT 'Active',

    FOREIGN KEY (StudentID)
    REFERENCES STUDENT(StudentID)
    ON DELETE CASCADE
);

-- =========================================================
-- 5. PUBLIC HOSTEL APPLICATIONS
-- =========================================================

CREATE TABLE HOSTEL_APPLICATION (
    ApplicationID INT AUTO_INCREMENT PRIMARY KEY,
    Username VARCHAR(50) NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    ContactNo VARCHAR(15) NOT NULL,
    RollNo VARCHAR(20) NOT NULL,
    Dept VARCHAR(50) NOT NULL,
    Gender ENUM('Male','Female','Other') NOT NULL,
    RequestedType ENUM('Single','Double','Quad') NOT NULL,
    Status ENUM('Pending','Approved','Rejected')
           DEFAULT 'Pending',
    AssignedRoomID INT NULL,
    ReviewedBy INT NULL,
    DecisionAt TIMESTAMP NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =========================================================
-- 6. DUMMY DATA
-- =========================================================

INSERT INTO USER
(UserID,Username,Password,Name,Email,ContactNo,Role)
VALUES
(1,'admin_uos','admin123','Ali Raza',
 'admin@uos.edu.pk','03001112222','Admin'),

(2,'warden_ali','warden123','Muhammad Ali',
 'warden@uos.edu.pk','03002223333','Warden'),

(3,'samiya_shahzad','student123','Samiya Shahzad',
 'samiya@gmail.com','03351112223','Student'),

(4,'arsheen_zahra','student123','Arsheen Zahra',
 'arsheen@gmail.com','03341234567','Student'),

(5,'accountant_ahmed','acc123','Ahmed Khan',
 'ahmed@uos.edu.pk','03221112222','Accountant'),

(6,'mess_babar','mess123','Babar Hussain',
 'babar@uos.edu.pk','03111112222','MessManager');

-- =========================================================
-- SUBTYPE DATA
-- =========================================================

INSERT INTO ADMIN VALUES
(1,'SuperAdmin');

INSERT INTO WARDEN VALUES
(2,'Morning','Block A');

INSERT INTO STUDENT VALUES
(3,'BSAI51S25R010','Artificial Intelligence','Female'),
(4,'BSAI51S25R002','Artificial Intelligence','Female');

INSERT INTO ACCOUNTANT VALUES
(5,'ACC-2026-001');

INSERT INTO MESS_MANAGER VALUES
(6,'Morning');

-- =========================================================
-- FLOOR DATA
-- =========================================================

INSERT INTO FLOOR (FloorNumber)
VALUES (1),(2);

-- =========================================================
-- ROOM DATA
-- =========================================================

INSERT INTO ROOM
(RoomNumber,FloorID,Capacity,CurrentOccupants,Status)
VALUES
('101',1,1,1,'Full'),
('102',1,2,1,'Available'),
('103',1,4,0,'Available'),
('201',2,2,2,'Full'),
('202',2,4,1,'Available');

-- =========================================================
-- APPLICATION DATA
-- =========================================================

INSERT INTO APPLICATION
(StudentID,WardenID,RoomID,AppDate,
 RequestedType,Status)
VALUES
(3,2,2,'2026-01-05','Double','Approved'),
(4,2,5,'2026-01-06','Quad','Pending');

-- =========================================================
-- FEE DATA
-- =========================================================

INSERT INTO FEE_PAYMENT
(StudentID,Amount,PaymentDate,
 PaymentType,Status)
VALUES
(3,15000,'2026-01-10','Online','Paid'),

(4,15000,'2026-01-12','Challan','Pending');

-- =========================================================
-- MESS DATA
-- =========================================================

INSERT INTO MESS
(StudentID,MealDate,PackageType,Status)
VALUES
(3,'2026-01-15','Standard','Active'),
(4,'2026-01-15','Premium','Active');
