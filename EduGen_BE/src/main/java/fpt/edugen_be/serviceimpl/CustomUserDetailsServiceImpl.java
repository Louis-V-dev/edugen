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

        // Check if account is deleted
        if(account.isDeleted()) {
            throw new UsernameNotFoundException("User account has been deleted: " + username);
        }

        // Log role information for debugging
        if (account.getRole() != null) {
            System.out.println("Account role name: " + account.getRole().getRoleName());
        } else {
            System.out.println("WARNING: Account role is null for username: " + username);
        }

        CustomUserDetails userDetails = new CustomUserDetails(account);
        System.out.println("UserDetails authorities: " + userDetails.getAuthorities());

        return userDetails;
    }
}
