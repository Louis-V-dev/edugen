package fpt.edugen_be.serviceimpl;

import fpt.edugen_be.entity.Account;
import fpt.edugen_be.repository.AccountRepository;
import fpt.edugen_be.security.CustomUserDetails;
import jakarta.transaction.Transactional;
import lombok.AllArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
@Transactional
public class CustomUserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private AccountRepository accountRepository;

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Account account = accountRepository.findByUsername(username);

        if(account == null) {
            throw new UsernameNotFoundException("User not found with username: " + username);
        }
        
        // Initialize role to avoid LazyInitializationException
        if (account.getRole() != null) {
            account.getRole().getRoleName(); // Force initialization
        }
        
        return new CustomUserDetails(account);
    }
}
