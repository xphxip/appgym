import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../theme/app_theme.dart';
import '../services/api_service.dart';
import 'login_screen.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({Key? key}) : super(key: key);

  void _signOut(BuildContext context) async {
    await ApiService().logout();
    if (context.mounted) {
      Navigator.pushReplacement(context, MaterialPageRoute(builder: (context) => const LoginScreen()));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('PROFILE'),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(icon: const Icon(Icons.settings), onPressed: () {}),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            const CircleAvatar(
              radius: 50,
              backgroundColor: AppTheme.neonYellow,
              child: Icon(Icons.person, size: 50, color: Colors.black),
            ),
            const SizedBox(height: 16),
            Text('John Doe', style: GoogleFonts.outfit(fontSize: 28, fontWeight: FontWeight.bold)),
            const Text('Joined June 2026', style: TextStyle(color: AppTheme.textGrey)),
            const SizedBox(height: 32),
            
            _buildInfoRow('HEIGHT', '180 cm', Icons.height),
            const SizedBox(height: 16),
            _buildInfoRow('WEIGHT', '80.5 kg', Icons.monitor_weight),
            const SizedBox(height: 16),
            _buildInfoRow('GOAL', 'Maintain', Icons.flag),
            
            const SizedBox(height: 48),
            ListTile(
              leading: const Icon(Icons.edit, color: AppTheme.textWhite),
              title: const Text('Edit Personal Information'),
              trailing: const Icon(Icons.arrow_forward_ios, size: 16, color: AppTheme.textGrey),
              onTap: () {},
            ),
            const Divider(color: AppTheme.cardDark),
            ListTile(
              leading: const Icon(Icons.logout, color: AppTheme.errorRed),
              title: const Text('Sign Out', style: TextStyle(color: AppTheme.errorRed)),
              onTap: () => _signOut(context),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, IconData icon) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        children: [
          Icon(icon, color: AppTheme.neonYellow),
          const SizedBox(width: 16),
          Text(label, style: const TextStyle(color: AppTheme.textGrey, fontWeight: FontWeight.bold)),
          const Spacer(),
          Text(value, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
        ],
      ),
    );
  }
}
