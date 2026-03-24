import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../theme/app_theme.dart';

class WorkoutsScreen extends StatelessWidget {
  const WorkoutsScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('WEEKLY FLOW', style: GoogleFonts.outfit(fontWeight: FontWeight.bold, letterSpacing: 1)),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Days of Week Row Mockup
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildDayChip('SEGUNDA', true),
                  _buildDayChip('TERÇA', false),
                  _buildDayChip('QUARTA', false),
                  _buildDayChip('QUINTA', false),
                ],
              ),
            ),
            const SizedBox(height: 32),
            
            Text('SERIES 01', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppTheme.textGrey, fontSize: 12)),
            const SizedBox(height: 16),
            _buildExerciseCard('BACK SQUAT', '4 sets x 8 reps', '120.0 kg'),
            const SizedBox(height: 16),
            _buildExerciseCard('DEADLIFT', '4 sets x 5 reps', '140.0 kg'),
            
            const SizedBox(height: 32),
            Text('SERIES 02', style: GoogleFonts.inter(fontWeight: FontWeight.w700, color: AppTheme.textGrey, fontSize: 12)),
            const SizedBox(height: 16),
            _buildExerciseCard('LEG EXTENSION', '3 sets x 12 reps', '60.0 kg'),
            
            const SizedBox(height: 32),
            Center(
              child: ElevatedButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.add, size: 20),
                label: const Text('ADD EXERCISE'),
                style: ElevatedButton.styleFrom(
                  minimumSize: const Size(200, 50),
                ),
              ),
            )
          ],
        ),
      ),
    );
  }

  Widget _buildDayChip(String label, bool isSelected) {
    return Container(
      margin: const EdgeInsets.only(right: 12),
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      decoration: BoxDecoration(
        color: isSelected ? AppTheme.neonYellow : AppTheme.cardDark,
        borderRadius: BorderRadius.circular(24),
      ),
      child: Text(
        label,
        style: TextStyle(
          color: isSelected ? Colors.black : AppTheme.textWhite,
          fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
        ),
      ),
    );
  }

  Widget _buildExerciseCard(String title, String sets, String weight) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          Container(
            width: 60,
            height: 60,
            decoration: BoxDecoration(
              color: Colors.black,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Icon(Icons.fitness_center, color: AppTheme.neonYellow),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                const SizedBox(height: 4),
                Text(sets, style: const TextStyle(color: AppTheme.textGrey, fontSize: 13)),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(weight, style: GoogleFonts.outfit(fontWeight: FontWeight.bold, fontSize: 18, color: AppTheme.textWhite)),
              const SizedBox(height: 8),
              Row(
                children: const [
                  Icon(Icons.play_circle_fill, size: 16, color: AppTheme.neonYellow),
                  SizedBox(width: 4),
                  Text('VIDEO', style: TextStyle(fontSize: 10, color: AppTheme.neonYellow, fontWeight: FontWeight.bold)),
                ],
              )
            ],
          )
        ],
      ),
    );
  }
}
