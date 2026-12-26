USE LogisticsDB
GO
-- Q1
SELECT COUNT(order_id) AS order_count 
FROM orders;

SELECT order_status,COUNT(*),CAST(COUNT(*)*100.00/SUM(COUNT(*)) OVER() AS DECIMAL(5,2)) AS order_pct
FROM orders
GROUP BY order_status;

-- Q2
WITH CTE1 AS (
    SELECT
        order_created_hour,
        COUNT(*) AS Total_Orders
    FROM Orders
    GROUP BY order_created_hour
),

CTE2 AS (
    SELECT
        order_created_hour,
        COUNT(*) AS Cancelled_Orders
    FROM Orders
    WHERE order_status = 'CANCELED'
    GROUP BY order_created_hour
)

SELECT
    CTE1.order_created_hour,
    CTE1.Total_Orders,
    COALESCE(CTE2.Cancelled_Orders, 0) AS Cancelled_Orders,
    CAST(
        COALESCE(CTE2.Cancelled_Orders, 0) * 100.0
        / NULLIF(CTE1.Total_Orders, 0)
        AS DECIMAL(5,2)
        ) AS Cancellation_Rate

FROM CTE1
LEFT JOIN CTE2
    ON CTE1.order_created_hour = CTE2.order_created_hour
ORDER BY order_created_hour;

-- Cancellation costs
SELECT
    COUNT(*) AS Cancelled_Orders,

    COUNT(order_delivery_cost) AS Has_Cost,

    COUNT(*) - COUNT(order_delivery_cost) AS Missing_Cost,

    SUM(CASE
        WHEN order_delivery_cost = 0 THEN 1
        ELSE 0
    END) AS Zero_Cost,

    SUM(CASE
        WHEN order_delivery_cost > 0 THEN 1
        ELSE 0
    END) AS Positive_Cost,

    AVG(order_delivery_cost) AS Avg_Cost

FROM dbo.orders
WHERE order_status = 'CANCELED';

---------------------------

SELECT
    order_created_hour,
    COUNT(*) AS Cancelled_Orders,

    COUNT(order_delivery_cost) AS Has_Cost,
    SUM(order_delivery_cost) AS Total_Cost,

    round(AVG(order_delivery_cost),2) AS Avg_Cost

FROM dbo.orders
WHERE order_status = 'CANCELED'
GROUP BY order_created_hour;

------------------------------------
WITH CTE AS (
    SELECT
        DATEDIFF(
            SECOND,
            order_moment_created,
            order_moment_finished
        ) / 60.0 AS TimeDiff
    FROM dbo.orders
    WHERE order_status = 'FINISHED'
)

SELECT DISTINCT
    COUNT(*) OVER() AS Valid_Orders,
    ROUND(AVG(TimeDiff) OVER(), 2) AS Mean_Cycle_Time,
    PERCENTILE_CONT(0.5)
WITHIN GROUP (ORDER BY TimeDiff)
OVER() AS Median_Cycle_Time,
PERCENTILE_CONT(0.9)
WITHIN GROUP (ORDER BY TimeDiff)
OVER() AS P90_Cycle_Time
FROM CTE
WHERE TimeDiff >= 0;

WITH CTE AS (
    SELECT
        DATEDIFF(
            SECOND,
            order_moment_created,
            order_moment_finished
        ) / 60.0 AS TimeDiff
    FROM dbo.orders
    WHERE order_status = 'FINISHED'
)

SELECT
    COUNT(*) AS Valid_Orders,

    SUM(CASE WHEN TimeDiff <= 60 THEN 1 ELSE 0 END)
        AS On_Time_Orders,

    SUM(CASE WHEN TimeDiff > 60 THEN 1 ELSE 0 END)
        AS Delayed_Orders,

    ROUND(
        SUM(CASE WHEN TimeDiff <= 60 THEN 1 ELSE 0 END)
        * 100.0 / COUNT(*), 2
    ) AS SLA_Compliance_Rate,

    ROUND(
        SUM(CASE WHEN TimeDiff > 60 THEN 1 ELSE 0 END)
        * 100.0 / COUNT(*), 2
    ) AS SLA_Breach_Rate,

    ROUND(
        AVG(CASE WHEN TimeDiff > 60 THEN TimeDiff - 60 END), 2
    ) AS Average_Delay

FROM CTE
WHERE TimeDiff >= 0;

----------Hub Performance Analysis----------------

WITH CTE AS (
    SELECT
        S.hub_id,
        DATEDIFF(
            SECOND,
            O.order_moment_created,
            O.order_moment_finished
        ) / 60.0 AS TimeDiff
    FROM dbo.orders AS O
    INNER JOIN dbo.stores AS S
        ON O.store_id = S.store_id
    WHERE O.order_status = 'FINISHED'
)

SELECT
    hub_id,

    COUNT(*) AS Valid_Orders,

    SUM(CASE WHEN TimeDiff > 60 THEN 1 ELSE 0 END)
        AS Delayed_Orders,

    ROUND(
        SUM(CASE WHEN TimeDiff > 60 THEN 1 ELSE 0 END)
        * 100.0 / COUNT(*), 2
    ) AS SLA_Breach_Rate

FROM CTE
WHERE TimeDiff >= 0
GROUP BY hub_id
ORDER BY SLA_Breach_Rate DESC;

--------------------------Courier Performance Analysis--------------
SELECT
    driver_id,
    COUNT(DISTINCT delivery_order_id) AS Orders_Count
FROM dbo.deliveries
WHERE delivery_status = 'DELIVERED'
    AND driver_id IS NOT NULL
GROUP BY driver_id
ORDER BY Orders_Count DESC;

---------------------------------------------------------------------
WITH Single_Driver_Orders AS (
    SELECT
        delivery_order_id,
        MIN(driver_id) AS driver_id
    FROM dbo.deliveries
    WHERE delivery_status = 'DELIVERED'
        AND driver_id IS NOT NULL
    GROUP BY delivery_order_id
    HAVING COUNT(DISTINCT driver_id) = 1
)

SELECT
    D.driver_id,
    COUNT(DISTINCT O.order_id) AS Orders_Count,
    ROUND(SUM(O.order_delivery_fee), 2) AS Total_Revenue,
    ROUND(AVG(O.order_delivery_fee), 2) AS Avg_Revenue_per_Order
FROM Single_Driver_Orders AS D
INNER JOIN dbo.orders AS O
    ON D.delivery_order_id = O.delivery_order_id
WHERE O.order_status = 'FINISHED'
GROUP BY D.driver_id
ORDER BY Total_Revenue DESC;

------------------------------------------------------
WITH CTE AS (
SELECT  order_id,order_delivery_fee,order_delivery_cost , (order_delivery_fee-order_delivery_cost) AS Contribution
FROM orders
WHERE order_status = 'FINISHED'
AND order_delivery_cost IS NOT NULL
AND order_delivery_fee IS NOT NULL
)
SELECT COUNT(*) AS Valid_Orders,
SUM(order_delivery_fee) AS Total_Revenue,
SUM(order_delivery_cost) AS Total_Cost,
SUM(Contribution) AS Total_Contribution,
AVG(order_delivery_fee) AS Revenue_per_Order,
AVG(order_delivery_cost) AS Cost_per_Order,
AVG(Contribution) AS Contribution_per_Order,
CAST(
    SUM(Contribution) * 100.0 /
    NULLIF(SUM(order_delivery_fee), 0)
    AS DECIMAL(10,2)
) AS Contribution_Margin
FROM CTE;
--------------------------Contribution Analysis-------
WITH CTE AS (
    SELECT
        order_id,
        order_delivery_fee - order_delivery_cost AS Contribution,
        CASE
            WHEN order_delivery_fee > order_delivery_cost
                THEN 'Positive'
            WHEN order_delivery_fee < order_delivery_cost
                THEN 'Negative'
            ELSE 'Break-even'
        END AS Contribution_Category
    FROM dbo.orders
    WHERE order_status = 'FINISHED'
        AND order_delivery_fee IS NOT NULL
        AND order_delivery_cost IS NOT NULL
)

SELECT
    Contribution_Category,
    COUNT(*) AS Orders_Count,
    SUM(Contribution) AS Total_Contribution,
    AVG(Contribution) AS Avg_Contribution,
    COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() AS Orders_Share
FROM CTE
GROUP BY Contribution_Category;

