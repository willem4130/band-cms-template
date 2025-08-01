#!/usr/bin/env node

/**
 * Health Check Script
 * Comprehensive system health verification for production deployment
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

// Helper functions
const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

const logError = (message) => log(`❌ ${message}`, 'red');
const logSuccess = (message) => log(`✅ ${message}`, 'green');
const logWarning = (message) => log(`⚠️  ${message}`, 'yellow');
const logInfo = (message) => log(`ℹ️  ${message}`, 'blue');
const logStep = (message) => log(`\n${colors.bold}${colors.cyan}🔍 ${message}${colors.reset}`);

// Health check results
const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  checks: [],
};

// Add check result
const addCheck = (name, status, message, details = null) => {
  results.checks.push({ name, status, message, details });
  if (status === 'pass') results.passed++;
  else if (status === 'fail') results.failed++;
  else if (status === 'warn') results.warnings++;
};

// Execute command safely
const safeExec = (command, options = {}) => {
  try {
    return execSync(command, { encoding: 'utf8', ...options });
  } catch (error) {
    return null;
  }
};

// Check if file exists
const fileExists = (filePath) => {
  try {
    return fs.existsSync(filePath);
  } catch {
    return false;
  }
};

// Read JSON file safely
const readJsonFile = (filePath) => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
};

// Main health check function
async function runHealthCheck() {
  log(`\n${colors.bold}${colors.magenta}🏥 Band CMS Template - Health Check${colors.reset}`);
  log('='.repeat(50));

  // 1. Environment Setup Check
  logStep('Checking Environment Setup');
  
  // Check Node.js version
  const nodeVersion = process.version;
  const requiredNodeVersion = '18.0.0';
  const nodeVersionNumber = parseInt(nodeVersion.substring(1).split('.')[0]);
  
  if (nodeVersionNumber >= 18) {
    logSuccess(`Node.js version: ${nodeVersion}`);
    addCheck('Node.js Version', 'pass', `${nodeVersion} (>= 18.0.0)`);
  } else {
    logError(`Node.js version: ${nodeVersion} (requires >= 18.0.0)`);
    addCheck('Node.js Version', 'fail', `${nodeVersion} (requires >= 18.0.0)`);
  }

  // Check npm version
  const npmVersion = safeExec('npm --version');
  if (npmVersion) {
    logSuccess(`npm version: ${npmVersion.trim()}`);
    addCheck('npm Version', 'pass', npmVersion.trim());
  } else {
    logError('npm not found');
    addCheck('npm Version', 'fail', 'npm not found');
  }

  // 2. Project Structure Check
  logStep('Checking Project Structure');
  
  const requiredFiles = [
    'package.json',
    'next.config.ts',
    'tailwind.config.ts',
    'tsconfig.json',
    'prisma/schema.prisma',
    '.env.example',
    'src/app/layout.tsx',
    'src/app/cms/page.tsx',
    'src/contexts/cms-context.tsx',
    'src/lib/db/client.ts',
    'src/lib/config/env.ts',
    'vercel.json',
  ];

  requiredFiles.forEach(file => {
    if (fileExists(file)) {
      logSuccess(`Found: ${file}`);
      addCheck('Project Structure', 'pass', `${file} exists`);
    } else {
      logError(`Missing: ${file}`);
      addCheck('Project Structure', 'fail', `${file} missing`);
    }
  });

  // 3. Dependencies Check
  logStep('Checking Dependencies');
  
  const packageJson = readJsonFile('package.json');
  if (packageJson) {
    const requiredDeps = [
      'next',
      'react',
      'react-dom',
      '@prisma/client',
      'framer-motion',
      'gsap',
      'tailwindcss',
      'typescript',
      'zod',
    ];

    requiredDeps.forEach(dep => {
      const version = packageJson.dependencies?.[dep] || packageJson.devDependencies?.[dep];
      if (version) {
        logSuccess(`${dep}: ${version}`);
        addCheck('Dependencies', 'pass', `${dep} ${version}`);
      } else {
        logError(`Missing dependency: ${dep}`);
        addCheck('Dependencies', 'fail', `${dep} missing`);
      }
    });

    // Check for node_modules
    if (fileExists('node_modules')) {
      logSuccess('node_modules directory exists');
      addCheck('Dependencies', 'pass', 'node_modules installed');
    } else {
      logWarning('node_modules not found - run npm install');
      addCheck('Dependencies', 'warn', 'node_modules not found');
    }
  } else {
    logError('package.json not found or invalid');
    addCheck('Dependencies', 'fail', 'package.json invalid');
  }

  // 4. TypeScript Check
  logStep('Checking TypeScript Configuration');
  
  const tscCheck = safeExec('npx tsc --noEmit', { stdio: 'pipe' });
  if (tscCheck !== null) {
    logSuccess('TypeScript compilation successful');
    addCheck('TypeScript', 'pass', 'No type errors');
  } else {
    logError('TypeScript compilation failed');
    addCheck('TypeScript', 'fail', 'Type errors detected');
  }

  // 5. Linting Check
  logStep('Checking Code Quality');
  
  const lintCheck = safeExec('npx next lint --quiet', { stdio: 'pipe' });
  if (lintCheck !== null) {
    logSuccess('ESLint passed');
    addCheck('Linting', 'pass', 'No linting errors');
  } else {
    logWarning('ESLint found issues');
    addCheck('Linting', 'warn', 'Linting issues detected');
  }

  // 6. Environment Variables Check
  logStep('Checking Environment Configuration');
  
  const envExample = fileExists('.env.example');
  const envLocal = fileExists('.env.local');
  
  if (envExample) {
    logSuccess('.env.example found');
    addCheck('Environment', 'pass', '.env.example exists');
  } else {
    logError('.env.example not found');
    addCheck('Environment', 'fail', '.env.example missing');
  }

  if (envLocal) {
    logSuccess('.env.local found');
    addCheck('Environment', 'pass', '.env.local exists');
  } else {
    logWarning('.env.local not found - required for local development');
    addCheck('Environment', 'warn', '.env.local missing');
  }

  // Check critical environment variables
  const criticalEnvVars = [
    'DATABASE_URL',
    'NEXTAUTH_URL',
    'NEXTAUTH_SECRET',
  ];

  criticalEnvVars.forEach(envVar => {
    if (process.env[envVar]) {
      logSuccess(`${envVar} is set`);
      addCheck('Environment Variables', 'pass', `${envVar} configured`);
    } else {
      logWarning(`${envVar} not set`);
      addCheck('Environment Variables', 'warn', `${envVar} missing`);
    }
  });

  // 7. Database Check
  logStep('Checking Database Configuration');
  
  const prismaGenerate = safeExec('npx prisma generate', { stdio: 'pipe' });
  if (prismaGenerate !== null) {
    logSuccess('Prisma client generated successfully');
    addCheck('Database', 'pass', 'Prisma client generated');
  } else {
    logError('Prisma client generation failed');
    addCheck('Database', 'fail', 'Prisma generation failed');
  }

  // Check if Prisma client exists
  if (fileExists('node_modules/.prisma/client')) {
    logSuccess('Prisma client installed');
    addCheck('Database', 'pass', 'Prisma client exists');
  } else {
    logError('Prisma client not found');
    addCheck('Database', 'fail', 'Prisma client missing');
  }

  // 8. Build Check
  logStep('Checking Build Process');
  
  const buildCheck = safeExec('npm run build', { stdio: 'pipe' });
  if (buildCheck !== null) {
    logSuccess('Build completed successfully');
    addCheck('Build', 'pass', 'Build successful');
    
    // Check if .next directory exists
    if (fileExists('.next')) {
      logSuccess('.next directory created');
      addCheck('Build', 'pass', '.next directory exists');
    }
  } else {
    logError('Build failed');
    addCheck('Build', 'fail', 'Build failed');
  }

  // 9. Security Check
  logStep('Checking Security Configuration');
  
  const nextConfig = readJsonFile('next.config.ts');
  if (nextConfig || fileExists('next.config.ts')) {
    logSuccess('Next.js configuration found');
    addCheck('Security', 'pass', 'Next.js config exists');
  } else {
    logWarning('Next.js configuration not found');
    addCheck('Security', 'warn', 'Next.js config missing');
  }

  // Check for security headers in vercel.json
  const vercelConfig = readJsonFile('vercel.json');
  if (vercelConfig?.headers) {
    logSuccess('Security headers configured');
    addCheck('Security', 'pass', 'Security headers configured');
  } else {
    logWarning('Security headers not configured');
    addCheck('Security', 'warn', 'Security headers missing');
  }

  // 10. Final Report
  logStep('Health Check Summary');
  
  log(`\n📊 Results Summary:`);
  log(`✅ Passed: ${results.passed}`, 'green');
  log(`⚠️  Warnings: ${results.warnings}`, 'yellow');
  log(`❌ Failed: ${results.failed}`, 'red');
  log(`📝 Total Checks: ${results.checks.length}`);

  // Detailed results
  if (results.failed > 0) {
    log(`\n❌ Failed Checks:`, 'red');
    results.checks
      .filter(check => check.status === 'fail')
      .forEach(check => {
        log(`   • ${check.name}: ${check.message}`, 'red');
      });
  }

  if (results.warnings > 0) {
    log(`\n⚠️  Warnings:`, 'yellow');
    results.checks
      .filter(check => check.status === 'warn')
      .forEach(check => {
        log(`   • ${check.name}: ${check.message}`, 'yellow');
      });
  }

  // Overall status
  log('\n' + '='.repeat(50));
  if (results.failed === 0) {
    if (results.warnings === 0) {
      log('🎉 All health checks passed! System is ready for deployment.', 'green');
    } else {
      log('✅ Health check completed with warnings. Review warnings before deployment.', 'yellow');
    }
  } else {
    log('❌ Health check failed. Please fix the issues before deployment.', 'red');
    process.exit(1);
  }

  // Next steps
  log(`\n📋 Next Steps:`, 'blue');
  if (results.failed === 0 && results.warnings === 0) {
    log('   • Your system is ready for production deployment!');
    log('   • Run: npm run deploy:vercel');
  } else {
    log('   • Fix any failed checks');
    log('   • Review and address warnings');
    log('   • Run health check again: npm run health');
  }

  log('');
}

// Run the health check
runHealthCheck().catch(error => {
  logError(`Health check failed: ${error.message}`);
  process.exit(1);
});