export interface FlutterCodeSnippet {
  filename: string;
  language: string;
  description: string;
  code: string;
}

export const flutterCodeSnippets: FlutterCodeSnippet[] = [
  {
    filename: "models.dart",
    language: "dart",
    description: "Dart data models with fully-qualified JSON serialization, ideal for sqflite context.",
    code: `import 'dart:convert';

/// Represents a Product in the Inventory System.
class Product {
  final String id;
  final String name;
  final String sku;
  final String category;
  final double buyPrice;
  final double sellPrice;
  final int stockLevel;
  final String unit;

  Product({
    required this.id,
    required this.name,
    required this.sku,
    required this.category,
    required this.buyPrice,
    required this.sellPrice,
    required this.stockLevel,
    required this.unit,
  });

  Product copyWith({
    String? id,
    String? name,
    String? sku,
    String? category,
    double? buyPrice,
    double? sellPrice,
    int? stockLevel,
    String? unit,
  }) {
    return Product(
      id: id ?? this.id,
      name: name ?? this.name,
      sku: sku ?? this.sku,
      category: category ?? this.category,
      buyPrice: buyPrice ?? this.buyPrice,
      sellPrice: sellPrice ?? this.sellPrice,
      stockLevel: stockLevel ?? this.stockLevel,
      unit: unit ?? this.unit,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'sku': sku,
      'category': category,
      'buy_price': buyPrice,
      'sell_price': sellPrice,
      'stock_level': stockLevel,
      'unit': unit,
    };
  }

  factory Product.fromMap(Map<String, dynamic> map) {
    return Product(
      id: map['id'] as String,
      name: map['name'] as String,
      sku: map['sku'] as String,
      category: map['category'] as String,
      buyPrice: (map['buy_price'] as num).toDouble(),
      sellPrice: (map['sell_price'] as num).toDouble(),
      stockLevel: (map['stock_level'] as num).toInt(),
      unit: map['unit'] as String,
    );
  }
}

/// Represents a Supplier in the system.
class Supplier {
  final String id;
  final String name;
  final String company;
  final String phone;
  final String email;

  Supplier({
    required this.id,
    required this.name,
    required this.company,
    required this.phone,
    required this.email,
  });

  Map<String, dynamic> toMap() => {
    'id': id,
    'name': name,
    'company': company,
    'phone': phone,
    'email': email,
  };

  factory Supplier.fromMap(Map<String, dynamic> map) => Supplier(
    id: map['id'] as String,
    name: map['name'] as String,
    company: map['company'] as String,
    phone: map['phone'] as String,
    email: map['email'] as String,
  );
}

/// Represents a Customer in the system.
class Customer {
  final String id;
  final String name;
  final String phone;
  final String email;

  Customer({
    required this.id,
    required this.name,
    required this.phone,
    required this.email,
  });

  Map<String, dynamic> toMap() => {
    'id': id,
    'name': name,
    'phone': phone,
    'email': email,
  };

  factory Customer.fromMap(Map<String, dynamic> map) => Customer(
    id: map['id'] as String,
    name: map['name'] as String,
    phone: map['phone'] as String,
    email: map['email'] as String,
  );
}

/// Represents an item entry in the transaction ledger.
class LedgerTransaction {
  final String id;
  final String type; // 'IN' (Purchase) or 'OUT' (Sale)
  final String productId;
  final int quantity;
  final double pricePerUnit;
  final String entityId; // Supplier ID if IN, Customer ID if OUT
  final DateTime timestamp;
  final String? notes;

  LedgerTransaction({
    required this.id,
    required this.type,
    required this.productId,
    required this.quantity,
    required this.pricePerUnit,
    required this.entityId,
    required this.timestamp,
    this.notes,
  });

  Map<String, dynamic> toMap() => {
    'id': id,
    'type': type,
    'product_id': productId,
    'quantity': quantity,
    'price_per_unit': pricePerUnit,
    'entity_id': entityId,
    'timestamp': timestamp.toIso8601String(),
    'notes': notes,
  };

  factory LedgerTransaction.fromMap(Map<String, dynamic> map) => LedgerTransaction(
    id: map['id'] as String,
    type: map['type'] as String,
    productId: map['product_id'] as String,
    quantity: (map['quantity'] as num).toInt(),
    pricePerUnit: (map['price_per_unit'] as num).toDouble(),
    entityId: map['entity_id'] as String,
    timestamp: DateTime.parse(map['timestamp'] as String),
    notes: map['notes'] as String?,
  );
}`
  },
  {
    filename: "drift_database.dart",
    language: "dart",
    description: "Comprehensive Drift Dart code for the Relational DB Schema, leveraging type-safe components, active constraints, and reactive stream triggers.",
    code: `import 'package:drift/drift.dart';

part 'drift_database.g.dart';

// Definition of Products Table
class Products extends Table {
  TextColumn get id => text().withLength(min: 1, max: 50)();
  TextColumn get name => text().withLength(min: 1, max: 100)();
  TextColumn get sku => text().withLength(min: 1, max: 50).customConstraint('UNIQUE')();
  TextColumn get category => text().withLength(min: 1, max: 50)();
  RealColumn get buyPrice => real()();
  RealColumn get sellPrice => real()();
  IntColumn get stockLevel => integer().withDefault(const Constant(0))();
  TextColumn get unit => text().withLength(min: 1, max: 20)();

  @override
  Set<Column> get primaryKey => {id};
}

// Definition of Suppliers Table
class Suppliers extends Table {
  TextColumn get id => text().withLength(min: 1, max: 50)();
  TextColumn get name => text().withLength(min: 1, max: 100)();
  TextColumn get company => text().withLength(min: 1, max: 100)();
  TextColumn get phone => text().withLength(min: 1, max: 30)();
  TextColumn get email => text().withLength(min: 1, max: 100)();

  @override
  Set<Column> get primaryKey => {id};
}

// Definition of Customers Table
class Customers extends Table {
  TextColumn get id => text().withLength(min: 1, max: 50)();
  TextColumn get name => text().withLength(min: 1, max: 100)();
  TextColumn get phone => text().withLength(min: 1, max: 30)();
  TextColumn get email => text().withLength(min: 1, max: 100)();

  @override
  Set<Column> get primaryKey => {id};
}

// Definition of Ledger Transactions Table
class LedgerTransactions extends Table {
  TextColumn get id => text().withLength(min: 1, max: 50)();
  TextColumn get type => text().withLength(min: 2, max: 3)() ; // 'IN' or 'OUT'
  TextColumn get productId => text().references(Products, #id)();
  IntColumn get quantity => integer()();
  RealColumn get pricePerUnit => real()();
  TextColumn get entityId => text()(); // References Supplier ID or Customer ID
  DateTimeColumn get timestamp => dateTime().withDefault(currentDateAndTime)();
  TextColumn get notes => text().nullable()();

  @override
  Set<Column> get primaryKey => {id};
}

@DriftDatabase(tables: [Products, Suppliers, Customers, LedgerTransactions])
class AppDatabase extends _$AppDatabase {
  AppDatabase(QueryExecutor e) : super(e);

  @override
  int get schemaVersion => 1;

  // ==========================================
  // TRANSACTION MANAGER & DATA INTEGRITY LOGIC
  // ==========================================

  /// Records an inventory transaction and automatically adjusts product stock level safely.
  /// Fully implements transaction rollback if stock runs below 0.
  Future<void> executeStockTransaction({
    required String transactionId,
    required String productId,
    required String type, // 'IN' or 'OUT'
    required int quantity,
    required double price,
    required String entityId,
    String? notes,
  }) async {
    // Run in database transaction block for strict ACID compliance
    await transaction(() async {
      // 1. Fetch current product state
      final productQuery = select(products)..where((tbl) => tbl.id.equals(productId));
      final product = await productQuery.getSingleOrNull();

      if (product == null) {
        throw Exception('Product not found: $productId');
      }

      // 2. Compute stock change
      int stockAdjustment = type == 'IN' ? quantity : -quantity;
      int newStockLevel = product.stockLevel + stockAdjustment;

      // 3. Prevent Negative Stock Level (Data Integrity Constraint)
      if (newStockLevel < 0) {
        throw Exception(
          'Incomplete Transaction: Stock for "\${product.name}" cannot fall below 0. '
          'Available: \${product.stockLevel}, Requested output: $quantity'
        );
      }

      // 4. Update the computed product stock level
      await (update(products)..where((tbl) => tbl.id.equals(productId))).write(
        ProductsCompanion(
          stockLevel: Value(newStockLevel),
        ),
      );

      // 5. Insert transaction ledger entry
      await into(ledgerTransactions).insert(
        LedgerTransactionsCompanion.insert(
          id: transactionId,
          type: type,
          productId: productId,
          quantity: quantity,
          pricePerUnit: price,
          entityId: entityId,
          timestamp: Value(DateTime.now()),
          notes: Value(notes),
        ),
      );
    });
  }

  // Reactive stream queries for clean BLoC / Provider synchronization
  Stream<List<Product>> watchAllProducts() => select(products).watch();
  Stream<List<LedgerTransaction>> watchLedger() => select(ledgerTransactions).watch();
}`
  },
  {
    filename: "sqflite_db_helper.dart",
    language: "dart",
    description: "The Sqflite low-level Database Helper. Perfect for devices needing highly controlled hand-written SQL queries, transactions, and explicit foreign key integrity.",
    code: `import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import 'models.dart';

class SqfliteDatabaseHelper {
  static final SqfliteDatabaseHelper instance = SqfliteDatabaseHelper._init();
  static Database? _database;

  SqfliteDatabaseHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('inventory_ledger.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
      onConfigure: _onConfigure,
    );
  }

  Future _onConfigure(Database db) async {
    // Enable Foreign Key support
    await db.execute('PRAGMA foreign_keys = ON');
  }

  Future _createDB(Database db, int version) async {
    const textType = 'TEXT NOT NULL';
    const integerType = 'INTEGER NOT NULL';
    const realType = 'REAL NOT NULL';
    const nullableTextType = 'TEXT';

    await db.execute('''
      CREATE TABLE products (
        id $textType PRIMARY KEY,
        name $textType,
        sku TEXT NOT NULL UNIQUE,
        category $textType,
        buy_price $realType,
        sell_price $realType,
        stock_level INTEGER NOT NULL DEFAULT 0,
        unit $textType
      )
    ''');

    await db.execute('''
      CREATE TABLE suppliers (
        id $textType PRIMARY KEY,
        name $textType,
        company $textType,
        phone $textType,
        email $textType
      )
    ''');

    await db.execute('''
      CREATE TABLE customers (
        id $textType PRIMARY KEY,
        name $textType,
        phone $textType,
        email $textType
      )
    ''');

    await db.execute('''
      CREATE TABLE ledger_transactions (
        id $textType PRIMARY KEY,
        type $textType, -- 'IN' or 'OUT'
        product_id $textType,
        quantity $integerType,
        price_per_unit $realType,
        entity_id $textType,
        timestamp $textType,
        notes $nullableTextType,
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE RESTRICT
      )
    ''');
  }

  // ==========================================
  // TRANSACTION LEDGER CORE IMPLEMENTATION
  // ==========================================

  /// Performs a critical stock checkout (In/Out) with validation inside a safe SQLite Transaction.
  Future<void> createTransaction({
    required LedgerTransaction ledgerEntry,
  }) async {
    final db = await database;

    await db.transaction((txn) async {
      // 1. Fetch current stock details of the target product
      final List<Map<String, dynamic>> productMaps = await txn.query(
        'products',
        columns: ['name', 'stock_level'],
        where: 'id = ?',
        whereArgs: [ledgerEntry.productId],
      );

      if (productMaps.isEmpty) {
        throw Exception('Product ID \${ledgerEntry.productId} not found.');
      }

      final String productName = productMaps.first['name'] as String;
      final int currentStock = productMaps.first['stock_level'] as int;

      // 2. Perform math checking
      final int change = ledgerEntry.type == 'IN' ? ledgerEntry.quantity : -ledgerEntry.quantity;
      final int calculatedNextStock = currentStock + change;

      // 3. Strict safety check
      if (calculatedNextStock < 0) {
        throw Exception(
          'Stock Violation: Cannot complete sale. '
          'Product "$productName" has only $currentStock units, but $ledgerEntry.quantity was ordered.'
        );
      }

      // 4. Update the products table
      await txn.update(
        'products',
        {'stock_level': calculatedNextStock},
        where: 'id = ?',
        whereArgs: [ledgerEntry.productId],
      );

      // 5. Insert the historical transaction record
      await txn.insert('ledger_transactions', ledgerEntry.toMap());
    });
  }

  // CRUD READ queries for dashboards
  Future<List<Product>> getAllProducts() async {
    final db = await database;
    final result = await db.query('products', orderBy: 'name ASC');
    return result.map((json) => Product.fromMap(json)).toList();
  }

  Future<List<LedgerTransaction>> getLedgerHistory() async {
    final db = await database;
    final result = await db.query('ledger_transactions', orderBy: 'timestamp DESC');
    return result.map((json) => LedgerTransaction.fromMap(json)).toList();
  }
}`
  },
  {
    filename: "inventory_bloc.dart",
    language: "dart",
    description: "State Management Implementation using Bloc pattern (flutter_bloc library). Seamlessly triggers transactional state outputs and catches errors cleanly.",
    code: `import 'package:flutter_bloc/flutter_bloc.dart';
import 'models.dart';
import 'sqflite_db_helper.dart';

// Events
abstract class InventoryEvent {}

class LoadInventoryEvent extends InventoryEvent {}

class ClearAllEvent extends InventoryEvent {}

class AddStockTransactionEvent extends InventoryEvent {
  final LedgerTransaction transaction;
  AddStockTransactionEvent(this.transaction);
}

// States
abstract class InventoryState {}

class InventoryInitial extends InventoryState {}

class InventoryLoading extends InventoryState {}

class InventoryLoaded extends InventoryState {
  final List<Product> products;
  final List<LedgerTransaction> transactions;
  InventoryLoaded({required this.products, required this.transactions});
}

class InventoryError extends InventoryState {
  final String errorMessage;
  InventoryError(this.errorMessage);
}

// Bloc logic
class InventoryBloc extends Bloc<InventoryEvent, InventoryState> {
  final SqfliteDatabaseHelper dbHelper = SqfliteDatabaseHelper.instance;

  InventoryBloc() : super(InventoryInitial()) {
    on<LoadInventoryEvent>((event, emit) async {
      emit(InventoryLoading());
      try {
        final products = await dbHelper.getAllProducts();
        final txs = await dbHelper.getLedgerHistory();
        emit(InventoryLoaded(products: products, transactions: txs));
      } catch (e) {
        emit(InventoryError("Failed loading: \${e.toString()}"));
      }
    });

    on<AddStockTransactionEvent>((event, emit) async {
      try {
        // Run database checkout with real-time exception containment
        await dbHelper.createTransaction(ledgerEntry: event.transaction);
        
        // Refresh products and ledger records directly
        final products = await dbHelper.getAllProducts();
        final txs = await dbHelper.getLedgerHistory();
        emit(InventoryLoaded(products: products, transactions: txs));
      } catch (error) {
        // Emit error temporarily or handle gracefully without wiping current state
        final currentState = state;
        if (currentState is InventoryLoaded) {
          emit(InventoryError(error.toString()));
          // Fast-restore state back to previous success
          emit(currentState);
        } else {
          emit(InventoryError(error.toString()));
        }
      }
    });
  }
}`
  },
  {
    filename: "provider_state.dart",
    language: "dart",
    description: "Provider State Management Pattern using ChangeNotifier. A simpler but robust structure for reactive UI binding.",
    code: `import 'package:flutter/material.dart';
import 'models.dart';
import 'sqflite_db_helper.dart';

class InventoryProvider extends ChangeNotifier {
  final SqfliteDatabaseHelper _dbHelper = SqfliteDatabaseHelper.instance;

  List<Product> _products = [];
  List<LedgerTransaction> _transactions = [];
  bool _isLoading = false;
  String? _errorMessage;

  List<Product> get products => _products;
  List<LedgerTransaction> get transactions => _transactions;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  /// Loads full datasets reactive from Disk SQFlite DB
  Future<void> fetchAllData() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      _products = await _dbHelper.getAllProducts();
      _transactions = await _dbHelper.getLedgerHistory();
    } catch (e) {
      _errorMessage = "Disrupted while fetching database: \${e.toString()}";
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Processes transaction and recalculates reactive listeners securely.
  Future<bool> registerTransaction(LedgerTransaction tx) async {
    _errorMessage = null;
    notifyListeners();

    try {
      await _dbHelper.createTransaction(ledgerEntry: tx);
      await fetchAllData(); // Reload state
      return true;
    } catch (err) {
      _errorMessage = err.toString();
      notifyListeners();
      return false;
    }
  }

  void clearErrorMessage() {
    _errorMessage = null;
    notifyListeners();
  }
}`
  }
];
