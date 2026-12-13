const express = require('express');
const mysql = require('mysql2/promise');

const app = express();

app.use(express.json());


const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function createDatabase() {
    try {
        await pool.query(
            'CREATE DATABASE IF NOT EXISTS retail_store'
        );
        await pool.query('USE retail_store');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS suppliers (
                S_ID INT AUTO_INCREMENT PRIMARY KEY,
                S_Name VARCHAR(255) NOT NULL,
                ContactNumber VARCHAR(50)
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS products (
                P_ID INT AUTO_INCREMENT PRIMARY KEY,
                P_Name VARCHAR(255) NOT NULL,
                Price DECIMAL(10,2) NOT NULL,
                StockQuantity INT NOT NULL,
                S_ID INT,
                FOREIGN KEY (S_ID)
                REFERENCES Suppliers(S_ID)
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS sales (
                SaleID INT AUTO_INCREMENT PRIMARY KEY,
                P_ID INT NOT NULL,
                QuantitySold INT NOT NULL,
                SaleDate DATE,
                FOREIGN KEY (P_ID)
                REFERENCES Products(P_ID)
            )
        `);

        console.log('Database and Tables Created Successfully!');

    } catch (error) {
        console.log(error);
    }
}

createDatabase();





//2222222222222222222222222222222222222222222222222222222222222222222222222222222222

// Create a new product
app.post('/products', async (req, res) => {
    try {
        const { P_Name, Price, StockQuantity, S_ID } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO products
            (P_Name, Price, StockQuantity, S_ID)
            VALUES (?, ?, ?, ?)`,
            [P_Name, Price, StockQuantity, S_ID]
        );

        res.status(201).json({
            message: 'Product created successfully',
            P_ID: result.insertId
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all products
app.get('/products', async (req, res) => {
    try {
        const [result] = await pool.execute(
            'SELECT * FROM products'
        );

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get product by ID
app.get('/products/:id', async (req, res) => {
    try {
        const id=req.params.id;
        const [result] = await pool.execute(
            'SELECT * FROM products WHERE P_ID = ?',
            [id]
        );

        if (result.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.json(result[0]);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update product
app.put('/products/:id', async (req, res) => {
    try {
        const { P_Name, Price, StockQuantity, S_ID } = req.body;

        const [result] = await pool.execute(
            `UPDATE products SET P_Name = ?, Price = ?, StockQuantity = ?,  S_ID = ? WHERE P_ID = ?`,
            [P_Name, Price, StockQuantity, S_ID, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.json({
            message: 'Product updated successfully'
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete product
app.delete('/products/:id', async (req, res) => {
    try {
        const id=req.params.id;
        const [result] = await pool.execute(
            'DELETE FROM products WHERE P_ID = ?',[id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//33333333333333333333333333333333333333333333333333333333333333333333333333333333333333333

app.post('/supplier', async(req,res)=>{
    try {
        const { S_Name, ContactNumber } = req.body;

const [result] = await pool.execute(
    'INSERT INTO suppliers (S_Name, ContactNumber) VALUES (?, ?)',
    [S_Name, ContactNumber]
);
        res.status(201).json({message:"supplier added sucsessfully", S_ID: result.insertId})

    } catch (error) {
        res.status(500).json({ error: error.message})
    }
})

app.get('/supplier' , async(req,res)=>{
    try {
        [result]= await pool.execute('SELECT * FROM suppliers');
    res.json(result);
    } catch (error) {
        res.status(500).json({error : error.message});
    }
    
})

app.put('/supplier/:id', async(req,res)=>{
    try {
        const id= req.params.id;
        const {S_ID,S_Name,	ContactNumber}=req.body;
       const [result]= await pool.execute('UPDATE suppliers SET S_ID=? , S_Name=? , ContactNumber=? WHERE S_ID=?', [S_ID,S_Name,ContactNumber,id])
        if(result.affectedRows===0){
            return res.status(404).json({messege:"supplier not found"});
        }

        res.json({ message: 'supplier updated successfully'})
    } catch (error) {
        res.status(500).json({error:error.message});
    }
})

app.delete('/supplier/:id' , async(req,res)=>{
    try {
        const id= req.params.id;
   const [result]= await pool.execute('DELETE FROM suppliers WHERE S_ID=?',[id]);
    if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }
    res.json({messege:"supplier deleted successfully"})
    } catch (error) {
        
    }
    

})
//444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444444

app.post('/sales', async (req, res) => {
    try {
        const { P_ID, QuantitySold, SaleDate } = req.body;

        const [result] = await pool.execute(
            `INSERT INTO sales (P_ID, QuantitySold, SaleDate)
             VALUES (?, ?, ?)`,
            [P_ID, QuantitySold, SaleDate]
        );

        res.status(201).json({
            message: 'Sale recorded successfully',
            SaleID: result.insertId
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


app.get('/sales', async (req, res) => {
    try {
        const [result] = await pool.execute('SELECT * FROM sales');

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


app.get('/sales/product/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const [result] = await pool.execute('SELECT * FROM sales WHERE P_ID = ?',[id]);

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//55555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555555

app.post('/products/add-category', async(req,res)=>{
    try {
        const [result]= await pool.execute('ALTER TABLE products ADD COLUMN Category VARCHAR(100)');
        res.json({
            message: 'Category column added successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
})

app.delete('/products/remove-category', async (req, res) => {
    try {
        await pool.execute(
            'ALTER TABLE products DROP COLUMN Category'
        );

        res.json({
            message: 'Category column removed successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.put('/suppliers/change-contact', async (req, res) => {
    try {
        await pool.execute(
            'ALTER TABLE suppliers MODIFY COLUMN ContactNumber VARCHAR(15)'
        );

        res.json({
            message: 'ContactNumber changed to VARCHAR(15) successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.put('/products/require-name', async (req, res) => {
    try {
        await pool.execute(
            'ALTER TABLE products MODIFY COLUMN P_Name VARCHAR(255) NOT NULL'
        );

        res.json({
            message: 'P_Name is now NOT NULL'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666666


app.post('/initialize-data', async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [supplierResult] = await connection.execute(`INSERT INTO suppliers (S_Name, ContactNumber) VALUES (?, ?)`,
            ['FreshFoods', '01001234567']
        );
        const supplierID = supplierResult.insertId;

        ////// Add Milk
        const [milkResult] = await connection.execute(
            `INSERT INTO products (P_Name, Price, StockQuantity, S_ID) VALUES (?, ?, ?, ?)`,
            ['Milk', 15.00, 50, supplierID]
        );

        const milkID = milkResult.insertId;

        ///////Add Bread
        await connection.execute(
            `INSERT INTO products (P_Name, Price, StockQuantity, S_ID) VALUES (?, ?, ?, ?)`,
            ['Bread', 10.00, 30, supplierID]
        );

        /////////Add Eggs
        await connection.execute(
            `INSERT INTO products (P_Name, Price, StockQuantity, S_ID)  VALUES (?, ?, ?, ?)`,
            ['Eggs', 20.00, 40, supplierID]
        );

        await connection.execute(
            `INSERT INTO sales (P_ID, QuantitySold, SaleDate)  VALUES (?, ?, ?)`,
            [milkID, 2, '2025-05-20']
        );

        await connection.commit();

        res.status(201).json({
            message: 'Data inserted successfully',
            S_ID: supplierID,
            Milk_ID: milkID
        });

    } catch (error) {
        await connection.rollback();

        res.status(500).json({
            error: error.message
        });

    } finally {
        connection.release();
    }
});
//7777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777777


app.put('/products/update-bread-price', async (req, res) => {
    try {
        const [result] = await pool.execute(
            'UPDATE products SET Price = ? WHERE P_Name = ?', [25.00, 'Bread']);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Bread not found'
            });
        }

        res.json({
            message: 'Bread price updated successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
//88888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888888

app.delete('/products/delete-eggs', async (req, res) => {
    try {
        const [result] = await pool.execute(
            'DELETE FROM products WHERE P_Name = ?', ['Eggs'] );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Eggs not found'
            });
        }

        res.json({
            message: 'Eggs deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//999999999999999999999999999999999999999999999999999999999999999999999999999999

app.get('/reports/sales', async (req, res) => {
    try {
        const [result] = await pool.execute(
            `SELECT  products.P_ID,
                products.P_Name,
                SUM(sales.QuantitySold) AS TotalQuantitySold  FROM products
             INNER JOIN sales ON products.P_ID = sales.P_ID
             GROUP BY products.P_ID, products.P_Name`
        );

        res.json(result);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
//1000000000000000000000000000000000000000000000000000000000000000000000000000000

app.get('/reports/highest-stock', async (req, res) => {
    try {
        const [result] = await pool.execute(
            `SELECT * FROM products  ORDER BY StockQuantity DESC LIMIT 1`);

        if (result.length === 0) {
            return res.status(404).json({
                message: 'No products found'
            });
        }

        res.json(result[0]);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
//111111111111111111111111111111111111111111111111111111111111111111111111111

app.get('/reports/suppliers-start-f', async (req, res) => {
    try {
        const [result] = await pool.execute(
            `SELECT * FROM suppliers  WHERE S_Name LIKE 'F%'`);

        res.json(result);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
//12222222222222222222222222222222222222222222222222222222222222222222222


app.get('/reports/unsold-products', async (req, res) => {
    try {
        const [result] = await pool.execute(
            `SELECT products.*  FROM products LEFT JOIN sales
             ON products.P_ID = sales.P_ID
             WHERE sales.P_ID IS NULL`
        );

        res.json(result);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//1333333333333333333333333333333333333333333333333333333333333333333333

app.get('/reports/sales-details', async (req, res) => {
    try {
        const [result] = await pool.execute(
            `SELECT products.P_Name, sales.QuantitySold,  sales.SaleDate  FROM sales
             INNER JOIN products
             ON sales.P_ID = products.P_ID`
        );

        res.json(result);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});






app.all('{/*dummy}',(req,res)=>{
    res.status(404).json({messege:"route not found"});
})

app.listen(3000, () => {
    console.log('Server running on port 3000');
});

