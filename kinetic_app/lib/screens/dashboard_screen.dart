import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../theme/app_theme.dart';
import '../services/api_service.dart';
import '../models/user.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final ApiService _apiService = ApiService();
  User? _user;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final user = await _apiService.getUserProfile();
      if (mounted) {
        setState(() {
          _user = user;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator(color: AppTheme.neonYellow)),
      );
    }

    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text(
          'KINETIC',
          style: GoogleFonts.outfit(
            fontWeight: FontWeight.w900,
            color: AppTheme.neonYellow,
            fontStyle: FontStyle.italic,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.person, color: AppTheme.textWhite),
            onPressed: () {}, // Navigate to profile
          )
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'DAILY FUEL STATUS',
              style: GoogleFonts.inter(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: AppTheme.textGrey,
                letterSpacing: 2,
              ),
            ),
            const SizedBox(height: 8),
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                 '1,840', // Hardcoded mockup for now
                  style: GoogleFonts.outfit(
                    fontSize: 48,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.textWhite,
                    height: 1,
                  ),
                ),
                const SizedBox(width: 8),
                Text(
                  'kcal',
                  style: GoogleFonts.inter(
                    fontSize: 16,
                    color: AppTheme.textGrey,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 32),
            
            // Macros mockup
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _buildMacroStat('PROTEIN', '142g'),
                _buildMacroStat('CARBS', '185g'),
                _buildMacroStat('FAT', '53g'),
              ],
            ),
            
            const SizedBox(height: 48),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  "Today's Meals",
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                ElevatedButton.icon(
                  onPressed: () {},
                  icon: const Icon(Icons.add, size: 16),
                  label: const Text('Log Food'),
                  style: ElevatedButton.styleFrom(
                    minimumSize: const Size(100, 36),
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                  ),
                )
              ],
            ),
            const SizedBox(height: 16),
            
            // Meals list mockup
            _buildMealCard('Breakfast', 'Avocado Toast with Poached Egg', '450 kcal'),
            const SizedBox(height: 16),
            _buildMealCard('Lunch', 'Grilled Chicken Quinoa Bowl', '650 kcal'),
            
            const SizedBox(height: 32),
            Text(
              "Hydration",
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 16),
            // Hydration Card Mockup
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppTheme.cardDark,
                borderRadius: BorderRadius.circular(24),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Target: 3.0L', style: TextStyle(color: AppTheme.textGrey)),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Text('2.1', style: GoogleFonts.outfit(fontSize: 40, fontWeight: FontWeight.bold, color: AppTheme.textWhite)),
                      const Text('L', style: TextStyle(fontSize: 20, color: AppTheme.textGrey)),
                    ],
                  ),
                  const SizedBox(height: 16),
                  LinearProgressIndicator(
                    value: 2.1 / 3.0,
                    backgroundColor: Colors.black,
                    color: Colors.blueAccent,
                    minHeight: 12,
                    borderRadius: BorderRadius.circular(6),
                  )
                ],
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildMacroStat(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: AppTheme.textGrey, fontWeight: FontWeight.bold)),
        const SizedBox(height: 4),
        Text(value, style: const TextStyle(fontSize: 20, color: AppTheme.textWhite, fontWeight: FontWeight.bold)),
      ],
    );
  }

  Widget _buildMealCard(String title, String subtitle, String trailing) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          CircleAvatar(
            backgroundColor: AppTheme.neonYellow.withOpacity(0.2),
            radius: 24,
            child: const Icon(Icons.restaurant, color: AppTheme.neonYellow),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                const SizedBox(height: 4),
                Text(subtitle, style: const TextStyle(color: AppTheme.textGrey, fontSize: 13)),
              ],
            ),
          ),
          Text(trailing, style: const TextStyle(fontWeight: FontWeight.bold, color: AppTheme.neonYellow)),
        ],
      ),
    );
  }
}
